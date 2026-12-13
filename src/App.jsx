import { useState } from "react";
import {
  FileText, UploadCloud, Languages, ShieldCheck,
  CalendarDays, ListChecks, MessageCircle,
  AlertTriangle, Sparkles, Trash2, ArrowRight,
  FileCheck
} from "lucide-react";
import { readDocument } from "./utils/documentReader";
import "./App.css";

function App() {
  const [language, setLanguage] = useState("English");
  const [file, setFile] = useState(null);
  const [message, setMessage] = useState("");
  const [analysis, setAnalysis] = useState("");
  const [loading, setLoading] = useState(false);

  const handleFile = (e) => {
    const selected = e.target.files[0];
    if (!selected) return;

    const valid = [
      "application/pdf",
      "image/png",
      "image/jpeg",
      "image/webp"
    ];

    if (!valid.includes(selected.type)) {
      setMessage("Please upload a PDF or image file.");
      return;
    }

    setFile(selected);
    setAnalysis("");
    setMessage("Document selected successfully!");
  };

  const handleAnalyze = async () => {
    if (!file) return;

    try {
      setLoading(true);
      setAnalysis("");
      setMessage("Reading your document...");

      const documentText = await readDocument(file);

      if (!documentText.trim()) {
        throw new Error("No readable text found in the document.");
      }

      setMessage("Analyzing with Gemini AI...");

      const response = await fetch(
        "http://localhost:5000/api/analyze",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            documentText,
            language
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Analysis failed.");
      }

      setAnalysis(data.result);
      setMessage("Analysis completed successfully!");
    } catch (error) {
      setMessage(error.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon"><FileCheck /></div>
          <span>EasyDocs <b>AI</b></span>
        </div>

        <p className="menu-label">WORKSPACE</p>
        <div className="nav-item active"><UploadCloud /> Upload Document</div>
        <div className="nav-item"><FileText /> My Documents</div>
        <div className="nav-item"><MessageCircle /> Ask Questions</div>

        <div className="sidebar-bottom">
          <ShieldCheck />
          <div>
            <b>Your Privacy Matters</b>
            <p>Your documents stay under your control.</p>
          </div>
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <div>
            <p className="welcome">SMART DOCUMENT ASSISTANT</p>
            <h2>Welcome to EasyDocs AI</h2>
          </div>

          <div className="language-select">
            <Languages size={18} />
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
            >
              <option>English</option>
              <option>Tamil</option>
            </select>
          </div>
        </header>

        <section className="hero">
          <div>
            <span className="tag">
              <Sparkles size={14} /> YOUR DOCUMENT, SIMPLIFIED
            </span>

            <h1>
              Understand every document.<br />
              <span>In your language.</span>
            </h1>

            <p>
              Upload official documents and make complex information
              simple, clear and easy to understand.
            </p>
          </div>

          <div className="hero-icon">
            <FileText size={90} />
          </div>
        </section>

        <section className="section-heading">
          <div>
            <h2>Upload your document</h2>
            <p>Start by uploading a PDF or a photo of your document.</p>
          </div>

          <span className="secure">
            <ShieldCheck size={16} /> Secure workspace
          </span>
        </section>

        <section className="upload-card">
          <input
            type="file"
            id="document"
            accept=".pdf,image/png,image/jpeg,image/webp"
            onChange={handleFile}
            hidden
          />

          <label htmlFor="document" className="upload-area">
            <div className="upload-icon">
              <UploadCloud size={32} />
            </div>

            <h3>Drop your document here</h3>
            <p>or click below to browse your files</p>

            <span className="browse-btn">
              Browse Files <ArrowRight size={16} />
            </span>

            <small>
              PDF, JPG, PNG or WEBP · PDF must contain at least 2 pages
            </small>
          </label>

          {file && (
            <div className="file-preview">
              <FileText color="#3978e8" />

              <div>
                <b>{file.name}</b>
                <small>{(file.size / 1024).toFixed(1)} KB</small>
              </div>

              <button
                onClick={() => {
                  setFile(null);
                  setAnalysis("");
                  setMessage("");
                }}
              >
                <Trash2 size={18} />
              </button>
            </div>
          )}

          {message && <p className="message">{message}</p>}

          <div className="upload-footer">
            <span>
              <Languages size={16} />
              Output language: <b>{language}</b>
            </span>

            <button
              className="analyze-btn"
              disabled={!file || loading}
              onClick={handleAnalyze}
            >
              <Sparkles size={17} />
              {loading ? "Analyzing..." : "Analyze Document"}
            </button>
          </div>
        </section>

        {analysis && (
          <section className="upload-card analysis-result">
            <h2>
              <Sparkles size={20} /> Document Analysis
            </h2>

            <div className="analysis-text">
              {analysis}
            </div>
          </section>
        )}

        <section className="features">
          <div className="feature-card">
            <div className="feature-icon purple"><FileText /></div>
            <h3>Simple Summary</h3>
            <p>Understand complex documents in simple words.</p>
          </div>

          <div className="feature-card">
            <div className="feature-icon orange"><CalendarDays /></div>
            <h3>Important Details</h3>
            <p>Find deadlines, amounts and obligations.</p>
          </div>

          <div className="feature-card">
            <div className="feature-icon green"><ListChecks /></div>
            <h3>Next Steps</h3>
            <p>Follow an easy checklist of actions.</p>
          </div>

          <div className="feature-card">
            <div className="feature-icon blue"><MessageCircle /></div>
            <h3>Ask Questions</h3>
            <p>Get answers grounded in your document.</p>
          </div>
        </section>

        <section className="notice">
          <AlertTriangle size={20} />
          <p>
            <b>Important:</b> EasyDocs AI provides document explanations,
            not legal, financial or medical advice. Consult a qualified
            professional for important decisions.
          </p>
        </section>

        <footer>
          <span>© 2026 EasyDocs AI</span>
          <span>Clarity for everyone, in every language.</span>
        </footer>
      </main>
    </div>
  );
}

export default App;
