
import React, { useState } from "react";
import "./App.css";

export default function App() {
  const [page, setPage] = useState("news");

  return (
    <div className="app" dir="rtl">
      <header className="header">
        <div className="brand">
          <h1>AYBALL<span>.</span></h1>
          <p>خبرگزاری آی‌بال</p>
        </div>
        <div className="slogan">
          قدرتِ متفاوت بودن
        </div>
      </header>

      <main className="content">
        {page === "news" ? (
          <>
            <div className="section-title">
              <div>
                <span className="blue-dot"></span>
                <h2>آخرین اخبار</h2>
              </div>
              <span className="english">AYBALL NEWS</span>
            </div>

            <div className="welcome">
              <span className="welcome-label">
                به خبرگزاری آی‌بال خوش آمدید
              </span>
              <h2>
                فراتر از یک خبر،
                <br />
                <span>روایت متفاوت ورزش</span>
              </h2>
              <p>
                تازه‌ترین اخبار فوتبال، ورزش و رویدادهای ایران و جهان
              </p>
            </div>

            <div className="empty">
              <div className="empty-icon">📰</div>
              <h3>هنوز خبری منتشر نشده است</h3>
              <p>به‌زودی تازه‌ترین اخبار آی‌بال در اینجا قرار می‌گیرند.</p>
            </div>
          </>
        ) : (
          <div className="profile">
            <div className="avatar">A</div>
            <h2>حساب من</h2>
            <p>پروفایل کاربری AYBALL</p>
          </div>
        )}
      </main>

      <nav className="bottom-nav">
        <div
          className={page === "news" ? "nav-item active" : "nav-item"}
          onClick={() => setPage("news")}
        >
          <span>▤</span>
          <small>اخبارها</small>
        </div>

        <div
          className={page === "profile" ? "nav-item active" : "nav-item"}
          onClick={() => setPage("profile")}
        >
          <span>♙</span>
          <small>حساب من</small>
        </div>
      </nav>
    </div>
  );
}
0

