import React, { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { postDoctor } from "@/Api/doctorApi";

const UploadDoctor = () => {
  const [name, setName] = useState("");
  const [specialist, setSpecialist] = useState("");
  const [contact, setContact] = useState("");
  const [schedule, setSchedule] = useState([
    { day: "", location: "", startTime: "", endTime: "", slots: "" },
  ]);
  const [loading, setLoading] = useState(false);

  const handleScheduleChange = (index, field, value) => {
    const updated = [...schedule];
    updated[index] = { ...updated[index], [field]: value };
    setSchedule(updated);
  };

  const addSchedule = () => {
    setSchedule([
      ...schedule,
      { day: "", location: "", startTime: "", endTime: "", slots: "" },
    ]);
  };

  const removeSchedule = (index) => {
    if (schedule.length === 1) return;
    setSchedule(schedule.filter((_, i) => i !== index));
  };

const handleSubmit = async (e) => {
  e.preventDefault();

  const payload = {
    name,
    specialist,
    contact,
    schedule,
  };

  try {
    await postDoctor(payload);

    // ✅ RESET FORM
    setName("");
    setSpecialist("");
    setContact("");
    setSchedule([
      { day: "", location: "", startTime: "", endTime: "", slots: "" },
    ]);

    alert("Doctor added successfully");
  } catch (error) {
    console.error(error);
    alert("Doctors failed to add");
  }
};

  return (
    <div className="flex justify-center items-start min-h-screen bg-gray-50 p-4">
      <Card className="w-full max-w-3xl shadow-xl rounded-2xl">
        <CardHeader>
          <CardTitle className="text-xl font-semibold text-center">
            Upload Doctor
          </CardTitle>
        </CardHeader>

        <CardContent>
          <form className="space-y-4" onSubmit={handleSubmit}>
            <div className="grid gap-2">
              <Label>Doctor Name</Label>
              <Input
                placeholder="Enter doctor's name"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>

            <div className="grid gap-2">
              <Label>Specialist</Label>
              <Select value={specialist} onValueChange={setSpecialist}>
                <SelectTrigger>
                  <SelectValue placeholder="Select specialist" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Cardiologist">Cardiologist</SelectItem>
                  <SelectItem value="Dermatologist">Dermatologist</SelectItem>
                  <SelectItem value="Neurologist">Neurologist</SelectItem>
                  <SelectItem value="Pediatrician">Pediatrician</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="grid gap-2">
              <Label>Contact Number</Label>
              <Input
                type="tel"
                placeholder="Enter doctor's contact number"
                value={contact}
                onChange={(e) => setContact(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label>Schedule</Label>
              {schedule.map((s, index) => (
                <div key={index} className="grid grid-cols-6 gap-2">
                  <Input
                    placeholder="Day"
                    value={s.day}
                    onChange={(e) =>
                      handleScheduleChange(index, "day", e.target.value)
                    }
                  />
                  <Input
                    placeholder="Location"
                    value={s.location}
                    onChange={(e) =>
                      handleScheduleChange(index, "location", e.target.value)
                    }
                  />
                  <Input
                    type="time"
                    value={s.startTime}
                    onChange={(e) =>
                      handleScheduleChange(index, "startTime", e.target.value)
                    }
                  />
                  <Input
                    type="time"
                    value={s.endTime}
                    onChange={(e) =>
                      handleScheduleChange(index, "endTime", e.target.value)
                    }
                  />
                  <Input
                    type="number"
                    placeholder="Slots"
                    value={s.slots}
                    onChange={(e) =>
                      handleScheduleChange(index, "slots", e.target.value)
                    }
                  />
                  <Button
                    type="button"
                    variant="destructive"
                    onClick={() => removeSchedule(index)}
                  >
                    Remove
                  </Button>
                </div>
              ))}
              <Button type="button" onClick={addSchedule}>
                Add Schedule
              </Button>
            </div>

            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? "Saving..." : "Save Doctor"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default UploadDoctor;
