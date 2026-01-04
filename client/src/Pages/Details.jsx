// src/Pages/Details.jsx
import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { getSingleFile } from "../api/fileApi";

const Details = () => {
  const { id } = useParams(); // get the file ID from the URL
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!id) {
      setError("No file ID provided");
      setLoading(false);
      return;
    }

    const fetchFile = async () => {
      try {
        const res = await getSingleFile(id);
        setFile(res.data);
      } catch (err) {
        console.error("Fetch error:", err);
        setError(
          err.response?.data?.message || "Failed to fetch file details"
        );
      } finally {
        setLoading(false);
      }
    };

    fetchFile();
  }, [id]);

  if (loading) return <p>Loading file details...</p>;
  if (error) return <p style={{ color: "red" }}>{error}</p>;
  if (!file) return <p>No file found</p>;

  return (
    <div style={{ padding: "20px" }}>
      <h1>{file.name}</h1>
      <p><strong>Category:</strong> {file.category}</p>
      <p><strong>Uploaded By:</strong> {file.uploaded_by}</p>
      {file.fileUrl ? (
        <a
          href={`http://localhost:8080/${file.fileUrl}`}
          target="_blank"
          rel="noopener noreferrer"
        >
          View / Download File
        </a>
      ) : (
        <p>No file uploaded</p>
      )}
    </div>
  );
};

export default Details;





