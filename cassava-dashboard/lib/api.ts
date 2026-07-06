// Replace this URL once you deploy your Backend to Render
const API_BASE_URL = "https://your-api-url-from-render.onrender.com";

export async function predictDisease(file: File) {
  const formData = new FormData();
  formData.append("file", file);

  const response = await fetch(`${API_BASE_URL}/predict`, {
    method: "POST",
    body: formData,
  });

  if (!response.ok) throw new Error("API call failed");
  return response.json();
}