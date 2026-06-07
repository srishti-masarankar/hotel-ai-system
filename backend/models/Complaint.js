import mongoose from "mongoose";

const complaintSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    room: { type: String, required: true },
    issue: { type: String, required: true },
    category: { type: String, default: "General" },
    status: { type: String, enum: ["pending", "in-progress", "resolved"], default: "pending" },
    priority: { type: String, enum: ["urgent", "normal", "low"], default: "normal" },
    assignedTo: { type: String, default: "" },
  },
  { timestamps: true }
);

export default mongoose.model("Complaint", complaintSchema);