/** @type {import('next').NextConfig} */
module.exports = {
  reactStrictMode: true,
  // Gifs come straight from Giphy, the image optimizer is not needed
  images: {
    unoptimized: true,
  },
};
