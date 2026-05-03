import { useEffect, useState } from "react";

const initialState = {
  title: "",
  description: "",
  date: "",
  time: "",
};

function MeetingForm({ onSubmit, editingMeeting, onCancel }) {
  const [formData, setFormData] = useState(initialState);

  useEffect(() => {
    if (editingMeeting) {
      setFormData({
        title: editingMeeting.title,
        description: editingMeeting.description || "",
        date: editingMeeting.date?.slice(0, 10) || "",
        time: editingMeeting.time,
      });
      return;
    }
    setFormData(initialState);
  }, [editingMeeting]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="meeting-form">
      <h2>{editingMeeting ? "Edit meeting" : "Create a meeting"}</h2>
      <input className="form-field" name="title" placeholder="Meeting title" value={formData.title} onChange={handleChange} required />
      <textarea className="form-field" name="description" placeholder="Description" value={formData.description} onChange={handleChange} rows={3} />
      <div className="meeting-form__grid">
        <input className="form-field" name="date" type="date" value={formData.date} onChange={handleChange} required />
        <input className="form-field" name="time" type="time" value={formData.time} onChange={handleChange} required />
      </div>
      <div className="meeting-form__actions">
        <button className="btn btn-primary" type="submit">
          {editingMeeting ? "Update Meeting" : "Create Meeting"}
        </button>
        {editingMeeting && (
          <button className="btn btn-secondary" type="button" onClick={onCancel}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}

export default MeetingForm;
