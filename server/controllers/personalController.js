const db = require("../config/db");
const nodemailer = require("nodemailer");
const cron = require("node-cron");

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: { user: "yourdocumedi@gmail.com", pass: "vclb exof xkwg bsrp" }
});

// Save personal health data
exports.savePersonalData = async (req, res) => {
  try {
    const { formData } = req.body;
    const { userId, bloodSugar, systolic, diastolic, stepCount, burnedCalories, weight, date } = formData;

    // Default to current date/time if not provided
    const dateToSave = date ? new Date(date) : new Date();

    const sql = `INSERT INTO personal_data 
      (user_id, blood_sugar, systolic, diastolic, step_count, burned_calories, weight, date)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)`;

    await db.query(sql, [userId, bloodSugar, systolic, diastolic, stepCount, burnedCalories, weight, dateToSave]);

    res.status(201).json({ message: "Data saved successfully", date: dateToSave });
  } catch (err) {
    console.error("Error saving personal data:", err);
    res.status(500).json({ message: "Error saving data", error: err.message });
  }
};

// Get personal data for chart
exports.getPersonalDataForChart = async (req, res) => {
  try {
    const { userId } = req.params;
    if (!userId) return res.status(400).json({ message: "userId is required" });

    const sql = `SELECT blood_sugar, systolic, diastolic, step_count, burned_calories, weight, date
                 FROM personal_data
                 WHERE user_id = ?
                 ORDER BY date ASC`;

    const [rows] = await db.query(sql, [userId]);

    const formattedData = rows.map(item => {
      const localDate = new Date(item.date); // convert MySQL DATETIME to local
      const year = localDate.getFullYear();
      const month = String(localDate.getMonth() + 1).padStart(2, "0");
      const day = String(localDate.getDate()).padStart(2, "0");

      return {
        bloodSugar: item.blood_sugar,
        systolic: item.systolic,
        diastolic: item.diastolic,
        stepCount: item.step_count,
        burnedCalories: item.burned_calories,
        weight: item.weight,
        date: `${year}-${month}-${day}` // ensures correct local date
      };
    });

    res.status(200).json({ message: "Data fetched for chart", data: formattedData });
  } catch (err) {
    console.error("Error fetching personal data for chart:", err);
    res.status(500).json({ message: "Error fetching data", error: err.message });
  }
};

// Add a medication
exports.addMedication = async (req, res) => {
  try {
    const { name, dosage, frequency, times, user, weekDays } = req.body;

    const [result] = await db.query(
      "INSERT INTO medications (name, dosage, frequency, user_id) VALUES (?, ?, ?, ?)",
      [name, dosage, frequency, user]
    );

    const medId = result.insertId;

    if (Array.isArray(times)) {
      for (const time of times) {
        await db.query("INSERT INTO medication_times (medication_id, time) VALUES (?, ?)", [medId, time]);
      }
    }

    if (frequency === "weekly" && Array.isArray(weekDays)) {
      for (const day of weekDays) {
        await db.query("INSERT INTO medication_weekdays (medication_id, day) VALUES (?, ?)", [medId, day]);
      }
    }

    res.status(201).json({ message: "Medication added", medId });
  } catch (err) {
    console.error("Error adding medication:", err);
    res.status(500).json({ message: "Error adding medication", error: err.message });
  }
};

// Get medications for a user
exports.getMedications = async (req, res) => {
  try {
    const { userId } = req.params;

    const [meds] = await db.query("SELECT * FROM medications WHERE user_id = ?", [userId]);

    const medsWithDetails = await Promise.all(
      meds.map(async med => {
        const [timesRows] = await db.query(
          "SELECT time FROM medication_times WHERE medication_id = ?",
          [med.id]
        );
        const [weekRows] = await db.query(
          "SELECT day FROM medication_weekdays WHERE medication_id = ?",
          [med.id]
        );
        return {
          _id: med.id,
          name: med.name,
          dosage: med.dosage,
          frequency: med.frequency,
          times: timesRows.map(t => t.time),
          weekDays: weekRows.map(w => w.day)
        };
      })
    );

    res.status(200).json(medsWithDetails);
  } catch (err) {
    console.error("Error fetching medications:", err);
    res.status(500).json({ message: "Error fetching medications", error: err.message });
  }
};


// Delete a medication
exports.deleteMedication = async (req, res) => {
  try {
    const { id } = req.params;

    const [result] = await db.query("DELETE FROM medications WHERE id = ?", [id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Medication not found" });
    }

    res.status(200).json({ message: "Medication deleted successfully" });
  } catch (err) {
    console.error("Error deleting medication:", err);
    res.status(500).json({ message: "Error deleting medication", error: err.message });
  }
};

// Cron job to send medication reminders
cron.schedule("* * * * *", async () => {
  try {
    const now = new Date(new Date().toLocaleString("en-US", { timeZone: "Asia/Dhaka" }));
    const [meds] = await db.query("SELECT * FROM medications");

    for (const med of meds) {
      const [times] = await db.query("SELECT time FROM medication_times WHERE medication_id = ?", [med.id]);
      const [weekDays] = await db.query("SELECT day FROM medication_weekdays WHERE medication_id = ?", [med.id]);

      for (const t of times) {
        const [hour, minute] = t.time.split(":").map(Number);
        const medTime = new Date(now);
        medTime.setHours(hour, minute, 0, 0);

        let shouldSend = false;
        if (med.frequency === "weekly") {
          const dayName = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"][medTime.getDay()];
          if (weekDays.map(d => d.day).includes(dayName)) shouldSend = true;
        } else if (med.frequency === "monthly") {
          if (medTime.getDate() === 1) shouldSend = true;
        }

        if (!shouldSend) continue;

        const diff = Math.abs(now.getTime() - medTime.getTime());
        if (diff < 60 * 1000) {
          const [users] = await db.query("SELECT * FROM users WHERE id = ?", [med.user_id]);
          const user = users[0];

          if (user && user.email) {
            await transporter.sendMail({
              from: "yourdocumedi@gmail.com",
              to: user.email,
              subject: "Medication Reminder 💊",
              text: `Hi ${user.name}, Reminder: Take ${med.name} (${med.dosage})`
            });
          }
        }
      }
    }
  } catch (err) {
    console.error("Error in medication cron job:", err);
  }
});

// Generate health recommendations
exports.getRecommendations = async (req, res) => {
  try {
    const { userId } = req.params;
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const [vitalsList] = await db.query(
      "SELECT * FROM personal_data WHERE user_id = ? AND date >= ?",
      [userId, thirtyDaysAgo]
    );

    if (!vitalsList.length) return res.status(200).json({ recommendations: ["No vitals data for the last 30 days."] });

    const [users] = await db.query("SELECT * FROM users WHERE id = ?", [userId]);
    const user = users[0];
    const heightInM = (user?.height || 170) / 100;

    let avg = { weight: 0, bmi: 0, systolic: 0, diastolic: 0, bloodSugar: 0 };
    let countBP = 0;

    vitalsList.forEach(v => {
      avg.weight += v.weight || 0;
      avg.bmi += v.weight ? v.weight / (heightInM ** 2) : 0;
      if (v.systolic && v.diastolic) { avg.systolic += v.systolic; avg.diastolic += v.diastolic; countBP++; }
      avg.bloodSugar += v.blood_sugar || 0;
    });

    const n = vitalsList.length;
    avg.weight /= n;
    avg.bmi /= n;
    avg.systolic = countBP ? avg.systolic / countBP : 0;
    avg.diastolic = countBP ? avg.diastolic / countBP : 0;
    avg.bloodSugar /= n;

    const recommendations = [];

    // BMI-based recommendations
    if (avg.bmi >= 30) {
      recommendations.push(
        "Obese: Reduce calorie intake, increase exercise.",
        "Foods to eat: Leafy vegetables, fruits, whole grains, lean protein (chicken, fish, tofu).",
        "Foods to avoid: Sugary drinks, pastries, fried foods, processed snacks, excessive red meat.",
        "Exercise: Cardio 5–6 times/week, strength training 2–3 times/week.",
        "Sleep: 7–9 hours nightly.",
        "Stress reduction: Meditation, deep breathing, yoga."
      );
    } else if (avg.bmi >= 25) {
      recommendations.push(
        "Overweight: Maintain a healthy diet, exercise regularly.",
        "Foods to eat: Vegetables, fruits, whole grains, lean protein.",
        "Foods to avoid: Sugary and fried foods, processed snacks.",
        "Exercise: 30–45 min/day moderate activity.",
        "Sleep: 7–9 hours nightly.",
        "Stress reduction: Meditation, walking, or yoga."
      );
    } else if (avg.bmi < 18.5) {
      recommendations.push(
        "Underweight: Eat nutrient-rich foods and balanced meals.",
        "Foods to eat: Nuts, seeds, dairy, lean protein, complex carbs.",
        "Exercise: Light strength training to build muscle.",
        "Sleep: 7–9 hours nightly.",
        "Stress reduction: Avoid skipping meals and maintain consistency."
      );
    }

    // Blood pressure
    if (avg.systolic >= 140 || avg.diastolic >= 90) {
      recommendations.push(
        "High blood pressure: Reduce salt, exercise, consult doctor.",
        "Foods to eat: Fruits, vegetables, whole grains, low-fat dairy.",
        "Foods to avoid: Processed foods, high sodium snacks, fast food.",
        "Exercise: Moderate aerobic activity 30 min/day."
      );
    } else if (avg.systolic < 90 || avg.diastolic < 60) {
      recommendations.push(
        "Low blood pressure: Stay hydrated, eat small frequent meals.",
        "Include moderate salt in meals.",
        "Avoid sudden standing, maintain healthy blood sugar.",
        "Exercise: Light activity like walking or yoga."
      );
    }

    // Blood sugar
    if (avg.bloodSugar >= 126) {
      recommendations.push(
        "High blood sugar: Monitor carbs, consult doctor for diabetes.",
        "Foods to eat: High-fiber foods, lean protein, low-GI carbs.",
        "Foods to avoid: Sugary foods, soft drinks, processed carbs.",
        "Exercise: 30 min/day moderate activity."
      );
    } else if (avg.bloodSugar < 70) {
      recommendations.push(
        "Low blood sugar: Eat balanced meals every 3–4 hours.",
        "Include protein and complex carbs.",
        "Avoid skipping meals.",
        "Exercise: Light aerobic activity."
      );
    }

    // Heart rate
    const heartRates = vitalsList.map(v => v.heart_rate || 0);
    const avgHeartRate = heartRates.reduce((a, b) => a + b, 0) / heartRates.length;

    if (avgHeartRate > 100) {
      recommendations.push(
        "High heart rate: Rest, reduce stress, consult doctor if persists.",
        "Stress reduction: Meditation, deep breathing.",
        "Exercise: Light to moderate cardio only if doctor approves."
      );
    } else if (avgHeartRate < 50) {
      recommendations.push(
        "Low heart rate: Monitor symptoms, consult doctor.",
        "Light activity is fine, but consult if abnormal."
      );
    }

    // General recommendations
    recommendations.push(
      "Sleep schedule: Maintain 7–9 hours nightly, consistent bedtime and wake-up time.",
      "Stress management: Meditation 10–20 min daily, journaling, yoga, light walking.",
      "Hydration: Drink 2–3 L water daily."
    );

    res.status(200).json({ message: "Recommendations fetched", recommendations });
  } catch (err) {
    console.error("Error generating recommendations:", err);
    res.status(500).json({ message: "Error fetching recommendations", error: err.message });
  }
};

// Chat with Gemini AI
const API_KEY = "AIzaSyCcTLPPidtQvUVGuUZcTplb69KFGfbGg3A";
const GEMINI_URL = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent";

exports.chat = async (req, res) => {
  try {
    const { message } = req.body;
    if (!message) return res.status(400).json({ reply: "No message provided." });

    const payload = { contents: [{ parts: [{ text: message }] }] };
    const response = await fetch(`${GEMINI_URL}?key=${API_KEY}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });

    const data = await response.json();
    const botReply = data?.candidates?.[0]?.content?.parts?.[0]?.text || "Sorry, I couldn't generate a reply.";

    res.status(200).json({ reply: botReply });
  } catch (err) {
    console.error("Error in chat API:", err);
    res.status(500).json({ reply: "Something went wrong!" });
  }
};


