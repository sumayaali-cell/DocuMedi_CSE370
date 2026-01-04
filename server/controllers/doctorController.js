const Doctor = require("../models/doctorModel");

exports.saveDoctor = async (req, res) => {
  try {
    const { name, specialist, contact, schedule } = req.body;

    if (!name || !specialist || !contact) {
      return res.status(400).json({ success: false, message: "Missing doctor fields" });
    }

    const doctorId = await Doctor.create({ name, specialist, contact });

    if (Array.isArray(schedule) && schedule.length > 0) {
      const normalizedSchedule = schedule.map((s) => ({
        day: s.day,
        location: s.location,
        start_time: s.startTime,
        end_time: s.endTime,
        slots: s.slots,
      }));

      await Doctor.addSchedule(doctorId, normalizedSchedule);
    }

    res.status(201).json({
      success: true,
      message: "Doctor added successfully",
    });
  } catch (error) {
    console.error("ADD DOCTOR ERROR:", error);
    res.status(500).json({
      success: false,
      message: "Doctors failed to add",
    });
  }
};

exports.getDoctors = async (req, res) => {
  try {
    const doctors = await Doctor.findAllWithSchedule();
    res.status(200).json({
      success: true,
      data: doctors,
      message: "Doctors fetched successfully",
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch doctors",
    });
  }
};








