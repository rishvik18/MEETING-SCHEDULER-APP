export const getApiErrorMessage = (error, fallback) => {
  const data = error?.response?.data;

  if (Array.isArray(data?.errors) && data.errors.length > 0) {
    return data.errors[0].msg || fallback;
  }

  return data?.message || fallback;
};
