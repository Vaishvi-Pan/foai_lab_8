import React, { useState } from 'react';

/**
 * SECURITY NOTE: 
 * - Never expose your API keys in the source code.
 * - Use a .env file for local development (VITE_HF_API_KEY).
 * - For production/deployment (e.g., Netlify, Vercel), set the environment variables in the provider's dashboard.
 */

const API_URL = "https://router.huggingface.co/hf-inference/models/stabilityai/stable-diffusion-xl-base-1.0";

const App = () => {
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [image, setImage] = useState(null);
  const [error, setError] = useState(null);

  const generateImage = async () => {
    if (!prompt.trim()) return;

    setLoading(true);
    setError(null);
    setImage(null);

    try {
      const response = await fetch(API_URL, {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${import.meta.env.VITE_HF_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ inputs: prompt }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to generate image. Please try again.");
      }

      const blob = await response.blob();
      const imageUrl = URL.createObjectURL(blob);
      setImage(imageUrl);
    } catch (err) {
      console.error(err);
      setError(err.message || "An unexpected error occurred.");
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = () => {
    if (!image) return;
    const link = document.createElement("a");
    link.href = image;
    link.download = `ai-image-${Date.now()}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !loading && prompt.trim()) {
      generateImage();
    }
  };

  return (
    <div className="container">
      <h1>AI Image Generator</h1>
      
      <div className="input-group">
        <input
          type="text"
          className="prompt-input"
          placeholder="Describe the image you want to see..."
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={loading}
        />
        
        <button 
          className="generate-btn"
          onClick={generateImage}
          disabled={loading || !prompt.trim()}
        >
          {loading ? (
            <div className="loading-spinner" style={{ width: '24px', height: '24px', borderWidth: '3px' }}></div>
          ) : (
            <>
              <span>✨</span>
              <span>Generate Magic</span>
            </>
          )}
        </button>
      </div>

      <div className="image-card">
        {loading ? (
          <div className="loading-spinner"></div>
        ) : image ? (
          <img src={image} alt="AI Generated" />
        ) : (
          <div className="placeholder">
            <div className="placeholder-icon">🎨</div>
            <p>Your creation will appear here. Enter a prompt to begin!</p>
          </div>
        )}
      </div>

      {error && (
        <div className="error-message">
          <strong>Error:</strong> {error}
        </div>
      )}

      {image && !loading && (
        <button className="download-btn" onClick={handleDownload}>
          Download Masterpiece
        </button>
      )}

      <footer style={{ marginTop: '30px', textAlign: 'center', fontSize: '0.8rem', color: 'rgba(255,255,255,0.4)' }}>
        Powered by Stable Diffusion XL & Hugging Face
      </footer>
    </div>
  );
};

export default App;
