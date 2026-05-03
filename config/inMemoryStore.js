const { randomUUID } = require("crypto");

const users = [];
const meetings = [];

const createUser = (user) => {
  const created = { ...user, _id: randomUUID() };
  users.push(created);
  return created;
};

const findUserByEmail = (email) => users.find((user) => user.email === email);
const findUserById = (id) => users.find((user) => user._id === id);

const createMeeting = (meeting) => {
  const created = {
    ...meeting,
    participants: meeting.participants || [],
    _id: randomUUID(),
    createdAt: new Date().toISOString(),
  };
  meetings.push(created);
  return created;
};

const getMeetingsByUser = (userId) =>
  meetings
    .filter((meeting) => meeting.user === userId)
    .sort((a, b) => new Date(a.date) - new Date(b.date) || a.time.localeCompare(b.time));

const getMeetingById = (meetingId) => meetings.find((meeting) => meeting._id === meetingId);

const getMeetingByJoinCode = (joinCode) => meetings.find((meeting) => meeting.joinCode === joinCode);

const getJoinedMeetingsByUser = (userId) =>
  meetings
    .filter((meeting) => meeting.user !== userId && meeting.participants?.some((participant) => participant.user === userId))
    .sort((a, b) => new Date(a.date) - new Date(b.date) || a.time.localeCompare(b.time));

const updateMeetingById = (meetingId, updates) => {
  const index = meetings.findIndex((meeting) => meeting._id === meetingId);
  if (index === -1) return null;

  meetings[index] = { ...meetings[index], ...updates };
  return meetings[index];
};

const deleteMeetingById = (meetingId) => {
  const index = meetings.findIndex((meeting) => meeting._id === meetingId);
  if (index === -1) return false;

  meetings.splice(index, 1);
  return true;
};

module.exports = {
  createUser,
  findUserByEmail,
  findUserById,
  createMeeting,
  getMeetingsByUser,
  getJoinedMeetingsByUser,
  getMeetingById,
  getMeetingByJoinCode,
  updateMeetingById,
  deleteMeetingById,
};
