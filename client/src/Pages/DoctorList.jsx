import React, { useEffect, useState } from "react";
import { getDoctor } from "../Api/doctorApi";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const DoctorList = () => {
  const [doctors, setDoctors] = useState([]);
  const [expandedId, setExpandedId] = useState(null);
  const [searchName, setSearchName] = useState("");
  const [searchSpecialist, setSearchSpecialist] = useState("");
  const [loading, setLoading] = useState(true);

  const fetchDoctors = async () => {
    try {
      const response = await getDoctor();
      setDoctors(response.data?.data || []);
    } catch (err) {
      console.error("Error fetching doctors:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDoctors();
  }, []);

  const toggleExpand = (id) => {
    setExpandedId(expandedId === id ? null : id);
  };

  const filteredDoctors = doctors.filter(
    (doc) =>
      doc.name?.toLowerCase().includes(searchName.toLowerCase()) &&
      doc.specialist?.toLowerCase().includes(searchSpecialist.toLowerCase())
  );

  if (loading) return <p className="text-center mt-10">Loading doctors...</p>;
  if (!doctors.length) return <p className="text-center mt-10">No doctors available</p>;

  return (
    <div className="p-4 space-y-4">
      <h2 className="text-2xl font-semibold">Doctor List</h2>

      <div className="flex justify-end gap-2 mb-4">
        <Input
          placeholder="Name"
          value={searchName}
          onChange={(e) => setSearchName(e.target.value)}
          className="w-64 h-8"
        />
        <Input
          placeholder="Specialist"
          value={searchSpecialist}
          onChange={(e) => setSearchSpecialist(e.target.value)}
          className="w-64 h-8"
        />
      </div>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>Contact</TableHead>
            <TableHead>Specialist</TableHead>
            <TableHead>Actions</TableHead>
          </TableRow>
        </TableHeader>

        <TableBody>
          {filteredDoctors.map((doc) => (
            <React.Fragment key={doc.id}>
              <TableRow className="hover:bg-gray-50">
                <TableCell>{doc.name}</TableCell>
                <TableCell>{doc.contact}</TableCell>
                <TableCell>{doc.specialist}</TableCell>
                <TableCell>
                  <Button size="sm" onClick={() => toggleExpand(doc.id)}>
                    {expandedId === doc.id ? "Collapse" : "Expand"}
                  </Button>
                </TableCell>
              </TableRow>

              {expandedId === doc.id && (
                <TableRow>
                  <TableCell colSpan={4} className="bg-gray-50 p-4">
                    {doc.schedule && doc.schedule.length > 0 ? (
                      <>
                        <div className="grid grid-cols-5 gap-2 font-semibold border-b pb-1 mb-1">
                          <span>Day</span>
                          <span>Location</span>
                          <span>Start</span>
                          <span>End</span>
                          <span>Slots</span>
                        </div>
                        {doc.schedule.map((s, i) => (
                          <div
                            key={i}
                            className="grid grid-cols-5 gap-2 text-sm border-b p-2"
                          >
                            <span>{s.day}</span>
                            <span>{s.location}</span>
                            <span>{s.startTime}</span>
                            <span>{s.endTime}</span>
                            <span>{s.slots}</span>
                          </div>
                        ))}
                      </>
                    ) : (
                      <p className="text-gray-500">No schedule available</p>
                    )}
                  </TableCell>
                </TableRow>
              )}
            </React.Fragment>
          ))}
        </TableBody>
      </Table>
    </div>
  );
};

export default DoctorList;




