export const getImageUrl = (url) => {
  if (!url) {
    return "https://images.unsplash.com/photo-1560518883-ce09059eeffa";
  }

  if (url.startsWith("http")) {
    return url;
  }

  return `http://localhost:8080${url}`;
};