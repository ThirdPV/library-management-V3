import React, { useEffect, useState } from "react";

export default function ThemeSwitcher() {
  const [theme, setTheme] = useState(localStorage.getItem("theme") || "flatly");

  useEffect(() => {
    const linkId = "bootswatch-theme-link";
    let link = document.getElementById(linkId);

    // If the <link> doesn't exist yet, create it
    if (!link) {
      link = document.createElement("link");
      link.id = linkId;
      link.rel = "stylesheet";
      document.head.appendChild(link);
    }

    // Update the href to the selected Bootswatch theme
    link.href = `https://cdn.jsdelivr.net/npm/bootswatch@5.3.3/dist/${theme}/bootstrap.min.css`;

    // Save preference
    localStorage.setItem("theme", theme);
  }, [theme]);

  return (
    <button
      className={`btn btn-sm ${
        theme === "flatly" ? "btn-outline-dark" : "btn-outline-light"
      }`}
      onClick={() => setTheme(theme === "flatly" ? "cyborg" : "flatly")}
    >
      {theme === "flatly" ? "🌙 Dark Mode" : "☀️ Light Mode"}
    </button>
  );
}
