const { DateTime } = require("luxon");
const Appointment = require("../models/appointmentModel");
const User = require("../models/userModel");
const nodemailer = require("nodemailer");
const cron = require("node-cron");

// Create a new appointment
exports.createAppointment = async (req, res) => {
  try {
    console.log("Create appointment request received");
    console.log("Appointment payload:", req.body);

    const apptId = await Appointment.create(req.body);

    res.status(201).json({
      message: "Appointment created successfully",
      apptId,
    });
  } catch (error) {
    console.error("Create appointment failed:", error);
    res.status(500).json("Internal Server Error");
  }
};

// Email sender
const sendEmail = async (to, subject, html) => {
  try {
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: "yourdocumedi@gmail.com",
        pass: "vclb exof xkwg bsrp",
      },
    });

    await transporter.sendMail({
      from: '"DocuMedi" <yourdocumedi@gmail.com>',
      to,
      subject,
      html,
    });

    console.log("Reminder email sent to:", to);
  } catch (err) {
    console.error("Email sending error:", err);
  }
};

// Cron job: check every minute
cron.schedule("* * * * *", async () => {
  try {
    console.log("⏰ Cron job running...");

    const now = DateTime.now().setZone("Asia/Dhaka");

    const appointments = await Appointment.findAll();

    for (const appt of appointments) {
      if (!appt.date || !appt.time) {
        console.warn(`Skipping appointment ${appt.name}: date or time missing`);
        continue;
      }

      // Parse appointment date & time
      const apptDate = DateTime.fromJSDate(new Date(appt.date)).setZone("Asia/Dhaka");
      const [hour, minute] = appt.time.split(":").map(Number);
      const apptDateTime = apptDate.set({ hour, minute, second: 0 });

      // Reminder time = 2 hours before appointment
      const reminderTime = apptDateTime.minus({ hours: 2 });

      // Check difference between now and reminder time
      const diffMs = now.diff(reminderTime).as("milliseconds");
      console.log(`Checking appointment: ${appt.name}, Appt: ${apptDateTime.toISO()}, Reminder: ${reminderTime.toISO()}, Diff(ms): ${diffMs}`);

      // Send reminder if within 1 minute of reminder time AND not already sent
      if (!appt.reminder_sent && diffMs >= 0 && diffMs <= 60 * 1000) {
        try {
          const user = await User.findById(appt.uploaded_by);
          if (user && user.email) {
            const html = `
              <h2>🩺 Appointment Reminder</h2>
              <p><strong>Name:</strong> ${appt.name}</p>
              <p><strong>Specialist:</strong> ${appt.specialist}</p>
              <p><strong>Reason:</strong> ${appt.reason}</p>
              <p><strong>Date:</strong> ${apptDateTime.toFormat("yyyy-MM-dd")}</p>
              <p><strong>Time:</strong> ${appt.time}</p>
            `;

            await sendEmail(user.email, "Your Appointment Reminder", html);

            // Mark reminder as sent
            await Appointment.markReminderSent(appt.id);
            console.log("Reminder marked as sent for:", appt.name);
          }
        } catch (userErr) {
          console.error("User fetch/email error:", userErr);
        }
      }
    }
  } catch (err) {
    console.error("Cron job error:", err);
  }
});







