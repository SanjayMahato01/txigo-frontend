
export const formatUrlQuery = (query: string) => {
  return query.trim().replace(/\s+/g, '-').toLowerCase();
};

export const decodeUrlQuery = (query: string) => {
  return query.replace(/-/g, ' ');
};