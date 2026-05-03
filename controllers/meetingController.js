const { validationResult } = require("express-validator");
const { randomBytes } = require("crypto");
const Meeting = require("../models/Meeting");
const User = require("../models/User");
const { isDemoMode } = require("../config/demoMode");
const {
  createMeeting: createMeetingInMemory,
  getMeetingsByUser,
  getJoinedMeetingsByUser,
  getMeetingById,
  getMeetingByJoinCode,
  findUserById,
  updateMeetingById,
  deleteMeetingById,
} = require("../config/inMemoryStore");

const createJoinCode = () => randomBytes(3).toString("hex").toUpperCase();

const createUniqueJoinCode = async () => {
  let joinCode = createJoinCode();
  if (isDemoMode()) {
    while (getMeetingByJoinCode(joinCode)) {
      joinCode = createJoinCode();
    }
    return joinCode;
  }

  // Loop until a unique code is found.
  // Collision chance is very low, but this keeps creation deterministic.
  // eslint-disable-next-line no-await-in-loop
  while (await Meeting.exists({ joinCode })) {
    joinCode = createJoinCode();
  }
  return joinCode;
};

const createMeeting = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const joinCode = await createUniqueJoinCode();
  const meeting = isDemoMode()
    ? createMeetingInMemory({
      ...req.body,
      joinCode,
      participants: [],
      user: req.user.id,
    })
    : await Meeting.create({
        ...req.body,
        joinCode,
        participants: [],
        user: req.user.id,
      });

  res.status(201).json({ message: "Meeting created", meeting });
};

const getMeetings = async (req, res) => {
  if (isDemoMode()) {
    const ownedMeetings = getMeetingsByUser(req.user.id);
    const joinedMeetings = getJoinedMeetingsByUser(req.user.id);
    return res.status(200).json({ ownedMeetings, joinedMeetings });
  }

  const [ownedMeetings, joinedMeetings] = await Promise.all([
    Meeting.find({ user: req.user.id }).sort({ date: 1, time: 1 }),
    Meeting.find({
      user: { $ne: req.user.id },
      "participants.user": req.user.id,
    }).sort({ date: 1, time: 1 }),
  ]);

  return res.status(200).json({ ownedMeetings, joinedMeetings });
};

const updateMeeting = async (req, res) => {
  const meeting = isDemoMode()
    ? getMeetingById(req.params.id)
    : await Meeting.findOne({ _id: req.params.id, user: req.user.id });

  if (meeting && meeting.user.toString() !== req.user.id.toString()) {
    return res.status(404).json({ message: "Meeting not found" });
  }

  if (!meeting) {
    return res.status(404).json({ message: "Meeting not found" });
  }

  const updatedMeeting = isDemoMode()
    ? updateMeetingById(req.params.id, req.body)
    : await Meeting.findByIdAndUpdate(req.params.id, req.body, {
        new: true,
        runValidators: true,
      });

  res.status(200).json({ message: "Meeting updated", meeting: updatedMeeting });
};

const deleteMeeting = async (req, res) => {
  const meeting = isDemoMode()
    ? getMeetingById(req.params.id)
    : await Meeting.findOne({ _id: req.params.id, user: req.user.id });

  if (meeting && meeting.user.toString() !== req.user.id.toString()) {
    return res.status(404).json({ message: "Meeting not found" });
  }

  if (!meeting) {
    return res.status(404).json({ message: "Meeting not found" });
  }

  if (isDemoMode()) {
    deleteMeetingById(req.params.id);
  } else {
    await Meeting.findByIdAndDelete(req.params.id);
  }
  res.status(200).json({ message: "Meeting deleted" });
};

const joinMeetingByCode = async (req, res) => {
  const joinCode = req.body.joinCode?.trim()?.toUpperCase();

  const meeting = isDemoMode()
    ? getMeetingByJoinCode(joinCode)
    : await Meeting.findOne({ joinCode });

  if (!meeting) {
    return res.status(404).json({ message: "Invalid join code" });
  }

  if (meeting.user.toString() === req.user.id.toString()) {
    return res.status(400).json({ message: "You are the host of this meeting" });
  }

  const existingParticipant = meeting.participants?.find(
    (participant) => participant.user.toString() === req.user.id.toString()
  );

  if (existingParticipant) {
    return res.status(200).json({ message: "Already joined", meeting });
  }

  const user = isDemoMode()
    ? findUserById(req.user.id)
    : await User.findById(req.user.id).select("name");

  const participantEntry = {
    user: req.user.id,
    name: user?.name || "Guest",
    joinedAt: new Date().toISOString(),
  };

  let updatedMeeting;
  if (isDemoMode()) {
    updatedMeeting = updateMeetingById(meeting._id, {
      participants: [...(meeting.participants || []), participantEntry],
    });
  } else {
    meeting.participants.push(participantEntry);
    updatedMeeting = await meeting.save();
  }

  return res.status(200).json({ message: "Joined meeting successfully", meeting: updatedMeeting });
};

module.exports = { createMeeting, getMeetings, updateMeeting, deleteMeeting, joinMeetingByCode };
