import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import MeetingForm from "../components/MeetingForm";
import { clearAuth, getUser } from "../services/authStorage";
import { createMeeting, deleteMeeting, getMeetings, joinMeeting, updateMeeting } from "../services/meetingService";

function DashboardPage() {
  const [ownedMeetings, setOwnedMeetings] = useState([]);
  const [joinedMeetings, setJoinedMeetings] = useState([]);
  const [editingMeeting, setEditingMeeting] = useState(null);
  const [joinCodeInput, setJoinCodeInput] = useState("");
  const navigate = useNavigate();
  const user = getUser();

  const fetchMeetings = async () => {
    try {
      const data = await getMeetings();
      setOwnedMeetings(data.ownedMeetings || []);
      setJoinedMeetings(data.joinedMeetings || []);
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not fetch meetings");
    }
  };

  useEffect(() => {
    fetchMeetings();
  }, []);

  const handleCreateOrUpdate = async (payload) => {
    try {
      if (editingMeeting) {
        await updateMeeting(editingMeeting._id, payload);
        toast.success("Meeting updated");
        setEditingMeeting(null);
      } else {
        await createMeeting(payload);
        toast.success("Meeting created");
      }
      fetchMeetings();
    } catch (error) {
      toast.error(error.response?.data?.message || "Action failed");
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteMeeting(id);
      toast.success("Meeting deleted");
      fetchMeetings();
    } catch (error) {
      toast.error(error.response?.data?.message || "Delete failed");
    }
  };

  const handleLogout = () => {
    clearAuth();
    navigate("/login");
  };

  const handleJoinMeeting = async (event) => {
    event.preventDefault();
    const normalizedCode = joinCodeInput.trim().toUpperCase();
    if (!normalizedCode) {
      toast.error("Enter a join code");
      return;
    }

    try {
      const data = await joinMeeting(normalizedCode);
      toast.success(data.message || "Joined meeting");
      setJoinCodeInput("");
      fetchMeetings();
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not join meeting");
    }
  };

  const getDateTimeWindow = (meeting) => {
    const start = new Date(`${meeting.date?.slice(0, 10)}T${meeting.time}:00`);
    const end = new Date(start.getTime() + 30 * 60 * 1000);
    return { start, end };
  };

  const formatGoogleDate = (dateValue) => dateValue.toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";

  const buildGoogleCalendarLink = (meeting) => {
    const { start, end } = getDateTimeWindow(meeting);
    const joinCode = meeting.joinCode || "N/A";
    const params = new URLSearchParams({
      action: "TEMPLATE",
      text: meeting.title,
      details: `${meeting.description || "Scheduled via Meeting Scheduler"}\nJoin code: ${joinCode}`,
      dates: `${formatGoogleDate(start)}/${formatGoogleDate(end)}`,
    });
    return `https://calendar.google.com/calendar/render?${params.toString()}`;
  };

  const buildOutlookCalendarLink = (meeting) => {
    const { start, end } = getDateTimeWindow(meeting);
    const joinCode = meeting.joinCode || "N/A";
    const params = new URLSearchParams({
      path: "/calendar/action/compose",
      rru: "addevent",
      subject: meeting.title,
      body: `${meeting.description || "Scheduled via Meeting Scheduler"}\nJoin code: ${joinCode}`,
      startdt: start.toISOString(),
      enddt: end.toISOString(),
    });
    return `https://outlook.live.com/calendar/0/deeplink/compose?${params.toString()}`;
  };

  const buildVideoCallLink = (meeting) => {
    const safeCode = (meeting.joinCode || meeting._id || "meeting-room").replace(/[^a-zA-Z0-9-]/g, "");
    return `https://meet.jit.si/MeetingScheduler-${safeCode}`;
  };

  const renderMeetingCard = (meeting, isOwned) => (
    <div key={meeting._id} className="meeting-card">
      <div className="meeting-card__top">
        <div>
          <h3 className="meeting-card__title">{meeting.title}</h3>
          <p className="meeting-card__description">{meeting.description || "No description"}</p>
          <p className="meeting-card__meta">
            {new Date(meeting.date).toLocaleDateString()} at {meeting.time}
          </p>
          <p className="meeting-card__join">
            Join code: <span>{meeting.joinCode || "N/A"}</span>
          </p>
        </div>
        {isOwned && (
          <div className="meeting-card__actions">
            <button className="btn btn-secondary" onClick={() => setEditingMeeting(meeting)}>
              Edit
            </button>
            <button className="btn btn-danger" onClick={() => handleDelete(meeting._id)}>
              Delete
            </button>
          </div>
        )}
      </div>

      <div className="meeting-card__footer">
        <div className="meeting-card__participants">
          Joined: {meeting.participants?.length ? meeting.participants.map((participant) => participant.name).join(", ") : "No one yet"}
        </div>
        <div className="meeting-card__links">
          <a className="meeting-card__video-link" href={buildVideoCallLink(meeting)} target="_blank" rel="noreferrer">
            Start / Join Video Call
          </a>
        </div>
      </div>

      <div className="meeting-card__footer">
        <div className="meeting-card__participants meeting-card__participants--muted">
          Use mic/camera buttons in call to connect or disconnect audio/video.
        </div>
        <div className="meeting-card__calendar">
          <a href={buildGoogleCalendarLink(meeting)} target="_blank" rel="noreferrer">
            Add to Google
          </a>
          <a href={buildOutlookCalendarLink(meeting)} target="_blank" rel="noreferrer">
            Add to Outlook
          </a>
        </div>
      </div>
    </div>
  );

  return (
    <div className="dashboard-page">
      <div className="dashboard-shell">
        <div className="dashboard-header">
          <div>
            <h1 className="dashboard-title">Meeting Dashboard</h1>
            <p className="dashboard-subtitle">Welcome, {user?.name || "User"}</p>
          </div>
          <button className="btn btn-danger" onClick={handleLogout}>
            Logout
          </button>
        </div>

        <div className="dashboard-grid">
          <div>
            <MeetingForm onSubmit={handleCreateOrUpdate} editingMeeting={editingMeeting} onCancel={() => setEditingMeeting(null)} />
            <form className="join-form" onSubmit={handleJoinMeeting}>
              <h2>Join a meeting</h2>
              <p>Ask the host for a join code and enter it here.</p>
              <div className="join-form__row">
                <input
                  value={joinCodeInput}
                  onChange={(event) => setJoinCodeInput(event.target.value)}
                  placeholder="Example: A12B3C"
                  maxLength={6}
                />
                <button type="submit" className="btn btn-primary">
                  Join
                </button>
              </div>
            </form>
          </div>

          <div className="dashboard-sections">
            <section>
              <h2>Your meetings</h2>
              {ownedMeetings.length === 0 ? <p className="empty-state">No meetings yet.</p> : ownedMeetings.map((meeting) => renderMeetingCard(meeting, true))}
            </section>

            <section>
              <h2>Meetings you joined</h2>
              {joinedMeetings.length === 0 ? (
                <p className="empty-state">You have not joined any meeting yet.</p>
              ) : (
                joinedMeetings.map((meeting) => renderMeetingCard(meeting, false))
              )}
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}

export default DashboardPage;
