import React, { useState } from "react";
import AuthModal from "./AuthModal";
export default function LandingPage(props) {
  const { onLoginSuccess } = props;

  const [modalOpen, setModalOpen] = useState(false);
  const [modalTab, setModalTab] = useState("login");
  function openModal(tab) {
    setModalTab(tab || "login");
    setModalOpen(true);
  }
 
  function handleClose() {
    setModalOpen(false);
  }
 
  // Guard: wrap onLoginSuccess so we never pass undefined into AuthModal
function handleAuthSuccess(userData) {
  console.log("LANDING PAGE RECEIVED:", userData);
  console.log("PROP RECEIVED:", onLoginSuccess);

  setModalOpen(false);

  if (onLoginSuccess) {
    onLoginSuccess(userData);
  }
}
  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;600;700&family=DM+Sans:wght@300;400;500;600&display=swap');
        *{margin:0;padding:0;box-sizing:border-box;}
        :root{
          --g:#1a6b4a;--gd:#0f4a32;--gl:#e8f5ee;
          --acc:#f5a623;--wh:#fff;--off:#f8f9f4;
          --tx:#1c2b20;--mu:#5a6e60;--br:#d4e2d8;
        }
        body{font-family:'DM Sans',sans-serif;color:var(--tx);background:var(--wh);}
        a{text-decoration:none;color:inherit;}
        button{cursor:pointer;font-family:'DM Sans',sans-serif;}
        html{scroll-behavior:smooth;}
 
        /* NAV */
        .nav{position:fixed;top:0;left:0;right:0;z-index:900;
          background:rgba(255,255,255,0.96);backdrop-filter:blur(12px);
          border-bottom:1px solid var(--br);
          display:flex;align-items:center;justify-content:space-between;
          padding:0 5%;height:68px;}
        .nav-logo{display:flex;align-items:center;gap:10px;}
        .nav-mark{width:36px;height:36px;border-radius:9px;background:var(--g);
          display:flex;align-items:center;justify-content:center;
          font-family:'Playfair Display',serif;color:#fff;font-weight:700;font-size:17px;}
        .nav-name{font-family:'Playfair Display',serif;font-size:20px;font-weight:700;color:var(--gd);}
        .nav-name span{color:var(--acc);}
        .nav-links{display:flex;gap:28px;list-style:none;}
        .nav-links a{font-size:14px;font-weight:500;color:var(--mu);transition:color .2s;}
        .nav-links a:hover{color:var(--g);}
        .nav-btns{display:flex;gap:10px;}
        .btn{padding:9px 20px;border-radius:8px;font-size:14px;font-weight:500;border:none;transition:all .2s;font-family:'DM Sans',sans-serif;}
        .btn-out{background:transparent;border:1.5px solid var(--g);color:var(--g);}
        .btn-out:hover{background:var(--gl);}
        .btn-solid{background:var(--g);color:#fff;}
        .btn-solid:hover{background:var(--gd);transform:translateY(-1px);}
 
        /* HERO */
        .hero{min-height:100vh;display:flex;align-items:center;
          background:linear-gradient(135deg,#f0f7f3 0%,#e8f5ee 60%,#fff 100%);
          padding:100px 5% 60px;position:relative;overflow:hidden;}
        .hero::before{content:'';position:absolute;top:-60px;right:-80px;
          width:500px;height:500px;border-radius:50%;
          background:radial-gradient(circle,rgba(26,107,74,0.08) 0%,transparent 70%);}
        .hero-content{max-width:600px;position:relative;z-index:1;}
        .badge{display:inline-flex;align-items:center;gap:8px;
          background:var(--gl);border:1px solid var(--br);color:var(--g);
          padding:5px 14px;border-radius:20px;font-size:13px;font-weight:500;margin-bottom:26px;}
        .badge::before{content:'●';font-size:8px;animation:p 2s infinite;}
        @keyframes p{0%,100%{opacity:1}50%{opacity:.4}}
        .hero h1{font-family:'Playfair Display',serif;font-size:clamp(36px,5vw,60px);
          font-weight:700;line-height:1.18;color:var(--gd);margin-bottom:18px;}
        .hero h1 em{color:var(--g);font-style:normal;}
        .hero p{font-size:17px;color:var(--mu);line-height:1.7;margin-bottom:32px;max-width:500px;}
        .hero-btns{display:flex;gap:12px;flex-wrap:wrap;}
        .hbtn-p{padding:13px 28px;border-radius:9px;font-size:15px;font-weight:600;background:var(--g);color:#fff;border:none;cursor:pointer;transition:all .2s;font-family:'DM Sans',sans-serif;}
        .hbtn-p:hover{background:var(--gd);transform:translateY(-1px);}
        .hbtn-s{padding:13px 28px;border-radius:9px;font-size:15px;font-weight:500;background:transparent;color:var(--g);border:1.5px solid var(--g);cursor:pointer;transition:all .2s;font-family:'DM Sans',sans-serif;}
        .hbtn-s:hover{background:var(--gl);}
        .hero-stats{display:flex;gap:36px;margin-top:48px;padding-top:28px;border-top:1px solid var(--br);}
        .s-num{font-family:'Playfair Display',serif;font-size:30px;font-weight:700;color:var(--gd);}
        .s-lbl{font-size:12px;color:var(--mu);margin-top:2px;}
        .hero-cards{position:absolute;right:5%;top:50%;transform:translateY(-50%);
          display:grid;grid-template-columns:1fr 1fr;gap:14px;opacity:.9;}
        .hc{background:#fff;border:1px solid var(--br);border-radius:14px;padding:20px;min-width:155px;animation:fl 4s ease-in-out infinite;}
        .hc:nth-child(2){animation-delay:1s;margin-top:24px;}
        .hc:nth-child(3){animation-delay:2s;}
        .hc:nth-child(4){animation-delay:3s;margin-top:24px;}
        @keyframes fl{0%,100%{transform:translateY(0)}50%{transform:translateY(-7px)}}
        .hc-icon{font-size:24px;margin-bottom:8px;}
        .hc-title{font-weight:600;font-size:13px;color:var(--tx);}
        .hc-sub{font-size:11px;color:var(--mu);margin-top:2px;}
 
        /* SECTIONS */
        section{padding:80px 5%;}
        .s-label{font-size:11px;font-weight:600;letter-spacing:2px;text-transform:uppercase;color:var(--g);margin-bottom:10px;}
        .s-title{font-family:'Playfair Display',serif;font-size:clamp(26px,3.5vw,40px);font-weight:700;color:var(--gd);line-height:1.25;margin-bottom:14px;}
        .s-sub{font-size:16px;color:var(--mu);max-width:560px;line-height:1.7;}
 
        /* EXPERTISE */
        .expertise{background:var(--off);}
        .exp-cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:20px;margin-top:44px;}
        .ec{background:#fff;border:1px solid var(--br);border-radius:14px;padding:24px;transition:all .3s;}
        .ec:hover{transform:translateY(-4px);box-shadow:0 14px 40px rgba(26,107,74,.1);border-color:var(--g);}
        .ec-icon{font-size:28px;margin-bottom:12px;}
        .ec h3{font-weight:600;font-size:15px;color:var(--gd);margin-bottom:6px;}
        .ec p{font-size:13px;color:var(--mu);line-height:1.6;}
 
        /* PRODUCTS */
        .prods{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:20px;margin-top:44px;}
        .pc{border-radius:18px;padding:28px;color:#fff;position:relative;overflow:hidden;transition:transform .3s;cursor:default;}
        .pc:hover{transform:scale(1.02);}
        .pc::after{content:'';position:absolute;top:-28px;right:-28px;width:110px;height:110px;border-radius:50%;background:rgba(255,255,255,.08);}
        .pc.p1{background:linear-gradient(135deg,#1a6b4a,#0f4a32);}
        .pc.p2{background:linear-gradient(135deg,#2980b9,#1a5f7a);}
        .pc.p3{background:linear-gradient(135deg,#8e44ad,#5e2d76);}
        .pc.p4{background:linear-gradient(135deg,#d35400,#922b21);}
        .pc-icon{font-size:32px;margin-bottom:12px;}
        .pc h3{font-weight:700;font-size:17px;margin-bottom:7px;}
        .pc p{font-size:13px;opacity:.82;line-height:1.55;}
 
        /* ABOUT */
        .about{background:var(--gd);color:#fff;}
        .about .s-label{color:var(--acc);}
        .about .s-title{color:#fff;}
        .about .s-sub{color:rgba(255,255,255,.7);}
        .about-grid{display:grid;grid-template-columns:1fr 1fr;gap:52px;align-items:center;}
        .a-stats{display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-top:28px;}
        .ast{background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.12);border-radius:10px;padding:18px;}
        .ast-num{font-family:'Playfair Display',serif;font-size:26px;font-weight:700;color:var(--acc);}
        .ast-lbl{font-size:12px;color:rgba(255,255,255,.6);margin-top:3px;}
        .certs{display:flex;gap:10px;flex-wrap:wrap;margin-top:26px;}
        .cert{background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.18);border-radius:7px;padding:7px 14px;font-size:12px;color:rgba(255,255,255,.85);}
        .team-box{background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.12);border-radius:18px;padding:28px;}
        .tm{display:flex;align-items:center;gap:12px;padding:12px;background:rgba(255,255,255,.06);border-radius:10px;margin-bottom:10px;}
        .tm:last-child{margin-bottom:0;}
        .tm-av{width:40px;height:40px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-weight:700;color:#fff;font-size:14px;flex-shrink:0;}
        .tm-name{font-weight:600;color:#fff;font-size:13px;}
        .tm-role{font-size:11px;color:rgba(255,255,255,.5);}
 
        /* CONTACT */
        .contact-grid{display:grid;grid-template-columns:1fr 1fr;gap:52px;align-items:start;margin-top:44px;}
        .ci{display:flex;gap:12px;margin-bottom:18px;align-items:flex-start;}
        .ci-icon{width:40px;height:40px;border-radius:9px;background:var(--gl);display:flex;align-items:center;justify-content:center;font-size:16px;flex-shrink:0;}
        .ci strong{display:block;font-size:13px;font-weight:600;color:var(--tx);}
        .ci span{font-size:13px;color:var(--mu);line-height:1.55;}
        .cf{background:var(--off);border:1px solid var(--br);border-radius:18px;padding:32px;}
        .cf h3{font-weight:600;font-size:17px;color:var(--gd);margin-bottom:20px;}
        .fg{margin-bottom:14px;}
        .fg label{display:block;font-size:12px;font-weight:500;color:var(--tx);margin-bottom:5px;}
        .fg input,.fg textarea{width:100%;padding:10px 13px;border:1.5px solid var(--br);border-radius:8px;font-family:'DM Sans',sans-serif;font-size:14px;color:var(--tx);background:#fff;outline:none;transition:border-color .2s;box-sizing:border-box;}
        .fg input:focus,.fg textarea:focus{border-color:var(--g);}
        .fg textarea{resize:vertical;min-height:90px;}
 
        /* FOOTER */
        footer{background:var(--gd);color:rgba(255,255,255,.65);padding:32px 5%;text-align:center;font-size:13px;}
        footer strong{color:#fff;}
        footer a{color:var(--acc);}
 
        @media(max-width:768px){
          .nav-links,.hero-cards{display:none;}
          .about-grid,.contact-grid{grid-template-columns:1fr;}
        }
      `}</style>
 
      {/* NAV */}
      <nav className="nav">
        <div className="nav-logo">
          <img src="/logo.png" alt="Winova logo" style={{ width: 120, height: 120, objectFit: 'contain' }} />
        </div>
        <ul className="nav-links">
          <li><a href="#expertise">Expertise</a></li>
          <li><a href="#products">Products</a></li>
          <li><a href="#about">About</a></li>
          <li><a href="#contact">Contact</a></li>
        </ul>
        <div className="nav-btns">
          <a className="btn btn-out" href="https://safescience.co.in/" target="_blank" rel="noreferrer" style={{textDecoration:'none'}}>Order Online</a>
          <button
            className="btn btn-solid"
            onClick={() => openModal("login")}
          >
            Staff Login
          </button>
        </div>
      </nav>
 
      {/* HERO */}
      <section className="hero" id="home">
        <div className="hero-content">
          <div className="badge">EST. 2012 · MSME Registered</div>
          <h1>Formulating Hygiene<br/>for <em>New India</em></h1>
          <p>Manufacturing innovative, sustainable, and eco-friendly hygiene products — from personal care to pet care — for India and the world.</p>
          <div className="hero-btns">
            <button className="hbtn-p" onClick={() => document.getElementById("contact")?.scrollIntoView({behavior:"smooth"})}>Get in Touch</button>
            <button className="hbtn-s" onClick={() => document.getElementById("products")?.scrollIntoView({behavior:"smooth"})}>Our Products</button>
          </div>
          <div className="hero-stats">
            <div><div className="s-num">100+</div><div className="s-lbl">Formulations</div></div>
            <div><div className="s-num">15+</div><div className="s-lbl">Years Experience</div></div>
            <div><div className="s-num">10+</div><div className="s-lbl">Client Retention Yrs</div></div>
          </div>
        </div>
        <div className="hero-cards">
          <div className="hc"><div className="hc-icon">🌿</div><div className="hc-title">Green Formulations</div><div className="hc-sub">Eco-friendly certified</div></div>
          <div className="hc"><div className="hc-icon">🔬</div><div className="hc-title">In-house R&D</div><div className="hc-sub">Custom solutions</div></div>
          <div className="hc"><div className="hc-icon">🏭</div><div className="hc-title">Low MOQ</div><div className="hc-sub">500ml to 225L</div></div>
          <div className="hc"><div className="hc-icon">🌏</div><div className="hc-title">Global Standards</div><div className="hc-sub">APAC ready</div></div>
        </div>
      </section>
 
      {/* EXPERTISE */}
      <section className="expertise" id="expertise">
        <p className="s-label">Our Expertise</p>
        <h2 className="s-title">Crafting High-Quality Formulations,<br/>Every Single Time</h2>
        <p className="s-sub">We transform client visions into reality — every product carries lasting brand value.</p>
        <div className="exp-cards">
          {[["🤝","Vendor Network","Global supplier contracts used by multinational brands."],
            ["🌱","Green Formulation","Eco-conscious formulations aligned with global sustainability."],
            ["💰","Cost Effective","Competitive pricing without compromising quality."],
            ["🎯","Hands-on Support","From formulation to final delivery under one roof."],
            ["🔍","Transparency","Open communication at every stage of production."],
            ["📦","Packaging","20ml retail packs to 225L institutional containers."]
          ].map(([icon,title,desc],i) => (
            <div className="ec" key={i}>
              <div className="ec-icon">{icon}</div>
              <h3>{title}</h3><p>{desc}</p>
            </div>
          ))}
        </div>
      </section>
 
      {/* PRODUCTS */}
      <section id="products">
        <p className="s-label">Product Range</p>
        <h2 className="s-title">Four Core Categories</h2>
        <p className="s-sub">Comprehensive hygiene solutions for every market segment.</p>
        <div className="prods">
          {[["p1","🧴","Personal Care","Hand wash, foam, sanitizers — 20ml retail to 225L."],
            ["p2","🏠","Home Care","Floor cleaners, glass cleaners, detergents — 500ml to 5L."],
            ["p3","👶","Baby Care","Alcohol-free sanitizers, mosquito shields, baby detergents."],
            ["p4","🐾","Pet Care","Alcohol-free sprays, pet detergents, tick repellants."]
          ].map(([cls,icon,title,desc],i) => (
            <div className={`pc ${cls}`} key={i}>
              <div className="pc-icon">{icon}</div>
              <h3>{title}</h3><p>{desc}</p>
            </div>
          ))}
        </div>
      </section>
 
      {/* ABOUT */}
      <section className="about" id="about">
        <div className="about-grid">
          <div>
            <p className="s-label">About Us</p>
            <h2 className="s-title">EST. 2012 — Built on Trust</h2>
            <p className="s-sub">15+ years of experience. Preferred partner for Fortune 500 companies across India and APAC.</p>
            <div className="a-stats">
              {[["100+","Formulations"],["15+","Years Experience"],["70K L","Monthly Capacity"],["10+","Client Retention Yrs"]].map(([n,l],i)=>(
                <div className="ast" key={i}><div className="ast-num">{n}</div><div className="ast-lbl">{l}</div></div>
              ))}
            </div>
            <div className="certs">
              {["🏆 ISO 9001:2015","🇮🇳 Make in India","✅ MSME Registered","🌿 Green Certified"].map((c,i)=>(
                <div className="cert" key={i}>{c}</div>
              ))}
            </div>
          </div>
          <div className="team-box">
            <h3 style={{fontFamily:"'Playfair Display',serif",fontSize:"18px",color:"#fff",marginBottom:"18px"}}>Our Team</h3>
            {[["A","Aadarsh Sivaraman","Managing Director","#f5a623"],
              ["M","Manisha Bisht","Operations Lead","#8e44ad"],
              ["R","Raja V.","Production Manager","#2980b9"],
              ["J","Jayashree Venkatesh","Accounts","#1a6b4a"],
            ].map(([init,name,role,bg],i)=>(
              <div className="tm" key={i}>
                <div className="tm-av" style={{background:bg}}>{init}</div>
                <div><div className="tm-name">{name}</div><div className="tm-role">{role}</div></div>
              </div>
            ))}
          </div>
        </div>
      </section>
 
      {/* CONTACT */}
      <section id="contact">
        <p className="s-label">Contact Us</p>
        <h2 className="s-title">Let's Start Formulating Your Ideas</h2>
        <div className="contact-grid">
          <div>
            {[["📍","Address","105-D, GN Mills PO, MTP Road\nCoimbatore – 641011"],
              ["📞","Phone","+91-9360402296\n+91-8300736296"],
              ["✉️","Email","sales@winova.co.in\nops@winova.co.in"]
            ].map(([icon,label,text],i)=>(
              <div className="ci" key={i}>
                <div className="ci-icon">{icon}</div>
                <div><strong>{label}</strong><span style={{whiteSpace:"pre-line"}}>{text}</span></div>
              </div>
            ))}
            <button
  className="btn btn-solid"
  style={{marginTop:"20px",padding:"13px 28px",fontSize:"15px"}}
  onClick={() => openModal("login")}
>
  Staff Login →
</button> 
          </div>
          <div className="cf">
            <h3>Send an Enquiry</h3>
            <div className="fg"><label>Full Name</label><input type="text" placeholder="Your name"/></div>
            <div className="fg"><label>Email</label><input type="email" placeholder="you@company.com"/></div>
            <div className="fg"><label>Subject</label><input type="text" placeholder="Product enquiry"/></div>
            <div className="fg"><label>Message</label><textarea placeholder="Tell us about your requirements..."/></div>
            <button className="btn btn-solid" style={{width:"100%",padding:"12px",fontSize:"15px"}}>Send Message</button>
          </div>
        </div>
      </section>
 
      <footer>
        <p><strong>Winova Private Limited</strong> — 105-D, GN Mills PO, MTP Road, Coimbatore – 641011</p>
        <p style={{marginTop:"8px"}}>© 2025 Winova Enterprises. All Rights Reserved. | <a href="https://www.winova.co.in">winova.co.in</a></p>
      </footer>
 
      {/* AUTH MODAL — only mounts when open */}
      {modalOpen && (
        <AuthModal
  onClose={handleClose}
  onLoginSuccess={handleAuthSuccess}
/>

      )}
    </>
  );
}
