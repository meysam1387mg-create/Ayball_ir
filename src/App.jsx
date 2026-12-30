import React, { useEffect, useState } from "react";
import "./App.css";

const field = {
  width: "100%",
  padding: "13px",
  margin: "7px 0 14px",
  borderRadius: "10px",
  border: "1px solid #333",
  background: "#171b24",
  color: "white",
  boxSizing: "border-box",
  fontSize: "15px"
};

const btn = {
  padding: "12px 18px",
  border: 0,
  borderRadius: "9px",
  background: "#1677ff",
  color: "white",
  fontWeight: "bold",
  cursor: "pointer",
  margin: "5px"
};

export default function App() {
  const [page, setPage] = useState("news");
  const [news, setNews] = useState([]);
  const [logged, setLogged] = useState(false);
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({
    title: "", summary: "", content: "",
    image_url: "", video_url: "", published: true
  });

  async function loadNews() {
    try {
      const response = await fetch("/api/news");
      if (response.ok) setNews(await response.json());
    } catch {}
  }

  async function loadAdmin() {
    const response = await fetch("/api/admin/news");
    if (response.ok) {
      setLogged(true);
      setNews(await response.json());
    } else {
      setLogged(false);
    }
  }

  useEffect(() => {
    loadNews();
  }, []);

  async function login(e) {
    e.preventDefault();
    setMessage("در حال ورود...");
    try {
      const response = await fetch("/api/login", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "ورود ناموفق بود");
      setPassword("");
      await loadAdmin();
      setMessage("ورود موفق بود");
    } catch (err) {
      setMessage(err.message);
    }
  }

  async function saveNews(e) {
    e.preventDefault();
    setMessage("در حال ذخیره...");
    try {
      const response = await fetch("/api/admin/news", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, id: editing || undefined })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "ذخیره انجام نشد");
      setMessage("خبر ذخیره شد");
      setEditing(null);
      setForm({
        title: "", summary: "", content: "",
        image_url: "", video_url: "", published: true
      });
      await loadAdmin();
    } catch (err) {
      setMessage(err.message);
    }
  }

  async function deleteNews(id) {
    if (!window.confirm("این خبر حذف شود؟")) return;
    const response = await fetch("/api/admin/news", {
      method: "POST",
      credentials: "same-origin",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "delete", id })
    });
    if (response.ok) {
      setMessage("خبر حذف شد");
      await loadAdmin();
    } else {
      setMessage("حذف انجام نشد");
    }
  }

  async function logout() {
    await fetch("/api/logout", {
      method: "POST",
      credentials: "same-origin"
    });
    setLogged(false);
    setEditing(null);
    setMessage("از حساب مدیر خارج شدی");
  }

  function editNews(item) {
    setEditing(item.id);
    setForm({
      title: item.title || "",
      summary: item.summary || "",
      content: item.content || "",
      image_url: item.image_url || "",
      video_url: item.video_url || "",
      published: Boolean(item.published)
    });
  }

  return (
    <div className="app" dir="rtl">
      <header className="header">
        <div className="brand">
          <h1>AYBALL<span>.</span></h1>
          <p>خبرگزاری آی‌بال</p>
        </div>
        <div className="slogan">قدرتِ متفاوت بودن</div>
      </header>

      <main className="content">
        {page === "news" ? (
          <>
            <div className="section-title">
              <div><span className="blue-dot"></span><h2>آخرین اخبار</h2></div>
              <span className="english">AYBALL NEWS</span>
            </div>
            <div className="welcome">
              <span className="welcome-label">به خبرگزاری آی‌بال خوش آمدید</span>
              <h2>فراتر از یک خبر،<br /><span>روایت متفاوت ورزش</span></h2>
              <p>تازه‌ترین اخبار فوتبال، ورزش و رویدادهای ایران و جهان</p>
            </div>
            {news.length === 0 ? (
              <div className="empty">
                <div className="empty-icon">📰</div>
                <h3>هنوز خبری منتشر نشده است</h3>
                <p>به‌زودی تازه‌ترین اخبار آی‌بال در اینجا قرار می‌گیرند.</p>
              </div>
            ) : news.map(item => (
              <article key={item.id} style={{background:"#171b24",padding:15,borderRadius:12,margin:"15px 0"}}>
                {item.image_url && <img src={item.image_url} alt="" style={{width:"100%",borderRadius:10}} />}
                <h3>{item.title}</h3>
                <p>{item.summary}</p>
                <p style={{whiteSpace:"pre-wrap"}}>{item.content}</p>
                {item.video_url && <a href={item.video_url} target="_blank" rel="noreferrer">مشاهده ویدئو</a>}
              </article>
            ))}
          </>
        ) : (
          <section style={{padding:"15px 0"}}>
            <h2>حساب من</h2>
            {!logged ? (
              <form onSubmit={login}>
                <h3>ورود مدیر آی‌بال</h3>
                <label>رمز ورود مدیر</label>
                <input style={field} type="password" value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="رمز مدیر" required />
                <button style={btn}>ورود به مدیریت</button>
              </form>
            ) : (
              <>
                <h3>مدیریت خبرها</h3>
                <form onSubmit={saveNews}>
                  <label>عنوان خبر</label>
                  <input style={field} value={form.title} required
                    onChange={e => setForm({...form,title:e.target.value})} />
                  <label>خلاصه خبر</label>
                  <textarea style={field} value={form.summary}
                    onChange={e => setForm({...form,summary:e.target.value})} />
                  <label>متن کامل خبر</label>
                  <textarea style={{...field,minHeight:140}} value={form.content} required
                    onChange={e => setForm({...form,content:e.target.value})} />
                  <label>لینک تصویر</label>
                  <input style={field} value={form.image_url}
                    onChange={e => setForm({...form,image_url:e.target.value})}
                    placeholder="https://..." />
                  <label>لینک ویدئو</label>
                  <input style={field} value={form.video_url}
                    onChange={e => setForm({...form,video_url:e.target.value})}
                    placeholder="https://..." />
                  <label style={{display:"block",margin:"10px 0"}}>
                    <input type="checkbox" checked={form.published}
                      onChange={e => setForm({...form,published:e.target.checked})} />
                    {" "}انتشار خبر
                  </label>
                  <button style={btn}>{editing ? "ذخیره ویرایش" : "ثبت خبر"}</button>
                  {editing && <button type="button" style={{...btn,background:"#555"}}
                    onClick={() => {
                      setEditing(null);
                      setForm({title:"",summary:"",content:"",image_url:"",video_url:"",published:true});
                    }}>انصراف</button>}
                </form>
                <hr />
                <h3>خبرهای ثبت‌شده</h3>
                {news.map(item => (
                  <div key={item.id} style={{background:"#171b24",padding:12,borderRadius:10,margin:"10px 0"}}>
                    <strong>{item.title}</strong>
                    <p>{item.published ? "منتشر شده" : "پیش‌نویس"}</p>
                    <button style={btn} onClick={() => editNews(item)}>ویرایش</button>
                    <button style={{...btn,background:"#b83232"}} onClick={() => deleteNews(item.id)}>حذف</button>
                  </div>
                ))}
                <button style={{...btn,background:"#555"}} onClick={logout}>خروج مدیر</button>
              </>
            )}
            {message && <p role="status">{message}</p>}
          </section>
        )}
      </main>

      <nav className="bottom-nav">
        <div className={page === "news" ? "nav-item active" : "nav-item"}
          onClick={() => setPage("news")}>
          <span>▤</span><small>اخبارها</small>
        </div>
        <div className={page === "profile" ? "nav-item active" : "nav-item"}
          onClick={() => {
            setPage("profile");
            loadAdmin();
          }}>
          <span>♙</span><small>حساب من</small>
        </div>
      </nav>
    </div>
  );
}
