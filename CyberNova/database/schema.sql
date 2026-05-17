-- ============================================================
--  CyberNova Database Schema
--  Run this file in MySQL Workbench against your target schema
-- ============================================================

CREATE DATABASE IF NOT EXISTS cybernova_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE cybernova_db;

-- ── Admin Users ───────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS admin_users (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  username      VARCHAR(80)  NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  created_at    DATETIME     DEFAULT CURRENT_TIMESTAMP
);

-- ── Service Requests ──────────────────────────────────────────
CREATE TABLE IF NOT EXISTS service_requests (
  id           INT AUTO_INCREMENT PRIMARY KEY,
  full_name    VARCHAR(150) NOT NULL,
  company      VARCHAR(150),
  email        VARCHAR(255) NOT NULL,
  phone        VARCHAR(50),
  country      VARCHAR(100),
  issue_type   VARCHAR(100) NOT NULL,
  description  TEXT         NOT NULL,
  urgency      ENUM('low','medium','high','critical') DEFAULT 'medium',
  status       ENUM('pending','in_review','resolved')  DEFAULT 'pending',
  submitted_at DATETIME     DEFAULT CURRENT_TIMESTAMP
);

-- ── Blog Articles ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS blog_articles (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  title       VARCHAR(255) NOT NULL,
  category    VARCHAR(80)  DEFAULT 'General',
  author      VARCHAR(150) DEFAULT 'CyberNova Team',
  content     LONGTEXT     NOT NULL,
  excerpt     TEXT,
  image_url   VARCHAR(500),
  published   TINYINT(1)   DEFAULT 0,
  created_at  DATETIME     DEFAULT CURRENT_TIMESTAMP,
  updated_at  DATETIME     DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- ── Case Studies ──────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS case_studies (
  id           INT AUTO_INCREMENT PRIMARY KEY,
  title        VARCHAR(255) NOT NULL,
  industry     VARCHAR(100),
  threat_type  VARCHAR(100),
  summary      TEXT,
  body         LONGTEXT     NOT NULL,
  outcome      TEXT,
  image_url    VARCHAR(500),
  published    TINYINT(1)   DEFAULT 0,
  created_at   DATETIME     DEFAULT CURRENT_TIMESTAMP
);

-- ── Testimonials ──────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS testimonials (
  id           INT AUTO_INCREMENT PRIMARY KEY,
  client_name  VARCHAR(150) NOT NULL,
  company      VARCHAR(150),
  rating       TINYINT      NOT NULL CHECK (rating BETWEEN 1 AND 5),
  message      TEXT         NOT NULL,
  approved     TINYINT(1)   DEFAULT 0,
  submitted_at DATETIME     DEFAULT CURRENT_TIMESTAMP
);

-- ── Gallery Items ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS gallery_items (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  image_url   VARCHAR(500) NOT NULL,
  caption     VARCHAR(255),
  event_name  VARCHAR(150),
  created_at  DATETIME     DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================
--  SEED DATA
-- ============================================================

-- Admin user: username=admin  password=Oke@76713009
INSERT IGNORE INTO admin_users (username, password_hash) VALUES
('admin', '$2a$10$ooXnbqjdM4H15PjjcXF77OFta9tIUuwPjC9kYdhMcy.s46xk2OeiK');

-- Blog Articles
INSERT INTO blog_articles (title, category, author, content, excerpt, image_url, published) VALUES
('Top 10 Ransomware Threats in 2025', 'Threat Intelligence',
 'Dr. Sarah Kimani',
 '<p>Ransomware attacks have evolved dramatically in 2025, targeting critical infrastructure, healthcare, and financial institutions at an unprecedented scale. This article examines the ten most dangerous ransomware families currently active and provides a framework for organisations to assess and reduce their exposure.</p><h3>1. BlackMatter 3.0</h3><p>A successor to the infamous DarkSide group, BlackMatter 3.0 employs double-extortion tactics—encrypting data while simultaneously exfiltrating sensitive records to leverage payment demands. The group targets organisations with annual revenues exceeding $100 million.</p><h3>2. LockBit 4.0</h3><p>LockBit continues to dominate the ransomware landscape with its Ransomware-as-a-Service (RaaS) model, allowing affiliates to deploy attacks with minimal technical expertise. The 4.0 variant introduces AI-assisted target reconnaissance.</p><p>Organisations should prioritise offline backups, network segmentation, and regular penetration testing to reduce their attack surface.</p>',
 'An in-depth analysis of the most dangerous ransomware families currently threatening organisations globally, with mitigation recommendations.',
 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=800', 1),

('Zero-Day Vulnerabilities: What They Are and How to Prepare', 'Cyber Risks',
 'Marcus Osei',
 '<p>A zero-day vulnerability is a software flaw unknown to the vendor giving attackers a window of opportunity before a patch is available. Understanding how zero-days are discovered, weaponised, and traded is essential for any security professional.</p><h3>The Zero-Day Lifecycle</h3><p>Zero-days progress through discovery, private exploitation, public disclosure, and patching. Nation-state actors and cybercriminal groups pay premium prices on dark web markets for unpatched vulnerabilities in widely-used software.</p><h3>Mitigation Strategies</h3><p>While you cannot patch what is unknown, you can reduce blast radius through network segmentation, least-privilege access controls, behavioural anomaly detection, and rapid incident response planning.</p>',
 'Understanding zero-day vulnerabilities and building organisational resilience before patches are available.',
 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=800', 1),

('Social Engineering: The Human Firewall', 'Security Awareness',
 'Dr. Sarah Kimani',
 '<p>Despite billions invested in technical controls, social engineering remains the most effective attack vector against organisations of all sizes. Attackers exploit trust, authority, urgency, and fear to manipulate employees into bypassing security controls.</p><h3>Common Techniques</h3><p>Phishing, vishing (voice phishing), smishing (SMS phishing), pretexting, and baiting are all forms of social engineering. Spear-phishing—highly targeted attacks tailored to specific individuals—accounts for the majority of successful breaches.</p><h3>Building a Human Firewall</h3><p>Security awareness training, simulated phishing campaigns, clear reporting procedures, and a no-blame culture for reporting mistakes are the cornerstones of human-centric security.</p>',
 'Why humans remain the primary attack surface and how to build a resilient security-aware culture.',
 'https://images.unsplash.com/photo-1573164713714-d95e436ab8d6?w=800', 1);

-- Case Studies
INSERT INTO case_studies (title, industry, threat_type, summary, body, outcome, image_url, published) VALUES
('Stopping a $4M Banking Trojan Attack', 'Financial Services', 'Banking Trojan / APT',
 'CyberNova detected and neutralised a sophisticated banking trojan campaign targeting a regional bank before any funds were exfiltrated.',
 '<p>A regional bank engaged CyberNova following anomalous network activity detected by their internal IT team. Within 6 hours of deployment, our SOC analysts identified indicators of compromise consistent with the Emotet-Qakbot trojan chain—a sophisticated multi-stage attack commonly used by organised financial crime groups.</p><h3>Discovery Phase</h3><p>Using network traffic analysis and endpoint behavioural telemetry, our team traced the initial infection vector to a spear-phishing email received by a finance department employee three weeks prior. The malware had been silently establishing persistence, mapping internal systems, and preparing for a credential-harvesting phase.</p><h3>Containment</h3><p>We immediately isolated affected endpoints, revoked compromised credentials, and deployed custom firewall rules blocking 47 command-and-control IP addresses. A full forensic image of affected systems was preserved for legal purposes.</p><h3>Remediation</h3><p>Post-incident hardening included multi-factor authentication deployment across all systems, privileged access management implementation, and a comprehensive staff security awareness programme.</p>',
 'Zero financial loss. Full network remediation completed in 72 hours. Bank achieved ISO 27001 compliance 4 months post-incident.',
 'https://images.unsplash.com/photo-1563986768609-322da13575f3?w=800', 1),

('Healthcare Data Breach Prevention', 'Healthcare', 'Ransomware / Data Exfiltration',
 'CyberNova conducted a pre-emptive penetration test that uncovered critical vulnerabilities before ransomware actors could exploit them.',
 '<p>A national hospital network commissioned CyberNova to conduct a comprehensive penetration test across their 12 facilities. The engagement revealed 3 critical, 8 high, and 23 medium severity vulnerabilities within their patient records management system.</p><h3>Critical Findings</h3><p>Our ethical hackers achieved remote code execution on the primary patient database server within 4 hours—using an unpatched Apache vulnerability combined with a weak service account password. Patient records for over 2.1 million individuals were theoretically accessible.</p><h3>Remediation Roadmap</h3><p>CyberNova delivered a prioritised 90-day remediation roadmap, including emergency patching for critical vulnerabilities, network segmentation to isolate clinical systems, and an encrypted backup solution with air-gapped storage.</p>',
 'All critical vulnerabilities remediated within 30 days. No data breach occurred. Client achieved HIPAA compliance certification.',
 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=800', 1);

-- Testimonials
INSERT INTO testimonials (client_name, company, rating, message, approved) VALUES
('James Mokoena', 'First National Bank', 5,
 'CyberNova''s incident response team was exceptional. They contained a potential breach in hours and their communication throughout was clear and professional. We wouldn''t trust anyone else with our security infrastructure.', 1),
('Dr. Priya Naidoo', 'HealthNet Africa', 5,
 'The penetration testing engagement was eye-opening. CyberNova''s report was detailed, prioritised, and actionable. Their team helped us understand our risk posture in terms our board could understand.', 1),
('Carlos Mendes', 'Meridian Logistics', 4,
 'Professional, thorough, and genuinely invested in our security outcomes. The security awareness training they delivered to our staff has measurably reduced our phishing click rates.', 1),
('Amina Hassan', 'TechBridge Solutions', 5,
 'CyberBot answered all my initial questions about our compliance gaps within minutes. Impressive AI tool that actually understands cybersecurity context. Highly recommend CyberNova.', 1);

-- Gallery Items
INSERT INTO gallery_items (image_url, caption, event_name) VALUES
('https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800', 'Keynote address on emerging threat landscapes', 'CyberNova Summit 2025'),
('https://images.unsplash.com/photo-1591115765373-5207764f72e7?w=800', 'Hands-on penetration testing workshop', 'Security Training Week 2025'),
('https://images.unsplash.com/photo-1558403194-611308249627?w=800', 'Red team vs blue team exercise', 'Advanced Threat Simulation Lab'),
('https://images.unsplash.com/photo-1515187029135-18ee286d815b?w=800', 'Security awareness workshop for executives', 'Board-Level Security Briefing'),
('https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=800', 'CyberNova analyst team collaboration session', 'SOC Operations Day'),
('https://images.unsplash.com/photo-1531482615713-2afd69097998?w=800', 'Incident response simulation exercise', 'Crisis Management Workshop 2025');
