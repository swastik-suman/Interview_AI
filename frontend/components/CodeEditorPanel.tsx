"use client";

import Editor from "@monaco-editor/react";
import { useState } from "react";

const LANGUAGES = [
  { id: "python", label: "Python" },
  { id: "javascript", label: "JavaScript" },
  { id: "cpp", label: "C++" },
];

const STARTER: Record<string, string> = {
  python: "def solve():\n    # write your solution here\n    pass\n",
  javascript: "function solve() {\n  // write your solution here\n}\n",
  cpp: "#include <bits/stdc++.h>\nusing namespace std;\n\nint main() {\n    // write your solution here\n    return 0;\n}\n",
};

export default function CodeEditorPanel({
  onSubmit,
  disabled,
}: {
  onSubmit: (code: string, language: string) => void;
  disabled?: boolean;
}) {
  const [language, setLanguage] = useState("python");
  const [code, setCode] = useState(STARTER["python"]);

  const changeLanguage = (lang: string) => {
    setLanguage(lang);
    setCode(STARTER[lang]);
  };

  return (
    <div className="rounded-[18px] border p-6" style={{ background: "#0D1220", borderColor: "var(--line)" }}>
      <div className="mb-3.5 flex items-center justify-between">
        <div className="font-mono text-[11px] uppercase tracking-[1.5px]" style={{ color: "var(--muted)" }}>
          Coding Round
        </div>
        <div className="flex gap-2">
          {LANGUAGES.map((l) => (
            <button
              key={l.id}
              onClick={() => changeLanguage(l.id)}
              className="font-mono rounded-lg border px-3 py-1.5 text-[11px]"
              style={
                language === l.id
                  ? { color: "var(--cyan)", borderColor: "var(--cyan)", background: "var(--panel-2)" }
                  : { color: "var(--muted)", borderColor: "var(--line)", background: "var(--panel-2)" }
              }
            >
              {l.label}
            </button>
          ))}
        </div>
      </div>

      <div className="overflow-hidden rounded-[10px] border" style={{ borderColor: "var(--line)" }}>
        <Editor
          height="280px"
          language={language}
          value={code}
          onChange={(val) => setCode(val ?? "")}
          theme="vs-dark"
          options={{
            fontSize: 13,
            fontFamily: "JetBrains Mono, monospace",
            minimap: { enabled: false },
            padding: { top: 16 },
            scrollBeyondLastLine: false,
          }}
        />
      </div>

      <div className="mt-4 flex justify-end">
        <button
          onClick={() => onSubmit(code, language)}
          disabled={disabled}
          className="font-display rounded-xl px-5 py-3 text-[13px] font-semibold disabled:opacity-50"
          style={{ background: "linear-gradient(120deg, var(--cyan), var(--violet))", color: "#08101a" }}
        >
          Submit solution
        </button>
      </div>
    </div>
  );
}
