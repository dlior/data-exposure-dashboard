export const webClient = {
  async fetchData() {
    const response = await fetch('/api');
    return response.json();
  },
};
