import React from "react";

export default function StatCard({ title, value, icon, description }) {
  return (
    <div className="stat-card">
      <div className="stat-info">
        <p>{title}</p>
        <h2>{value}</h2>
        {description && <small>{description}</small>}
      </div>
      <div className="stat-icon">{icon}</div>
    </div>
  );
}
