
import { useEffect, useState } from "react";
import axios from "axios";

export default function TranscriptBox({ videoId }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!videoId) return;
    setLoading(true);
    axios
      .post(
        `${process.env.REACT_APP_BACKEND_URL}/analyze-video/`,
        { videoId },
        { headers: { "Content-Type": "application/json" } }
      )
      .then((res) => setData(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [videoId]);

  if (loading) return <div className="p-4">Loading AI summary…</div>;
  if (!data) return null;

  return (
    <div className="bg-white p-4 shadow-md rounded-2xl w-80 h-full overflow-y-auto ml-4">
      <h2 className="text-xl font-bold mb-2">📄 Summary</h2>
      <p className="text-sm">{data.summary}</p>

      <h3 className="mt-4 font-semibold">🧠 Topics</h3>
      <ul className="list-disc list-inside">
        {data.topics.map((t, i) => (
          <li key={i}>{t}</li>
        ))}
      </ul>

      <h3 className="mt-4 font-semibold">❓ MCQs</h3>
      {data.mcqs.map((q, i) => (
        <div key={i} className="mt-2">
          <p className="font-medium">
            {i + 1}. {q.question}
          </p>
          <ul className="list-decimal list-inside ml-4">
            {q.options.map((opt, j) => (
              <li key={j}>{opt}</li>
            ))}
          </ul>
          <p className="text-xs italic">Answer: {q.answer}</p>
        </div>
      ))}
    </div>
  );
}