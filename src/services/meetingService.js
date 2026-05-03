import api from "./api";

export const getMeetings = async () => {
  const { data } = await api.get("/meetings");
  return data;
};

export const createMeeting = async (payload) => {
  const { data } = await api.post("/meetings", payload);
  return data;
};

export const updateMeeting = async (id, payload) => {
  const { data } = await api.put(`/meetings/${id}`, payload);
  return data;
};

export const deleteMeeting = async (id) => {
  const { data } = await api.delete(`/meetings/${id}`);
  return data;
};

export const joinMeeting = async (joinCode) => {
  const { data } = await api.post("/meetings/join", { joinCode });
  return data;
};
