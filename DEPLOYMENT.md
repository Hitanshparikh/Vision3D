# 🚀 Deployment & GitHub Guide

This guide will walk you through **pushing this project to GitHub** and **deploying it live** for anyone to see.

---

## 📂 Step 1: Create a GitHub Repository

1. Go to [GitHub.com](https://github.com/) and log in.
2. Click the **"+"** icon in the top right -> **New repository**.
3. **Repository Name**: Pick one of these premium suggestions:
   *   `VividBooth` (Short & Modern)
   *   `Vision3D` (Clean & Tech)
   *   `NeonSpace` (Aesthetic)
   *   `AuraBooth` (Premium feel)
   *   `Exho3D` (Interactive vibe)
4. **Description**: `Immersive 3D Virtual Exhibition Booth powered by Three.js & GSAP`
5. **Visibility**: Public (required for free GitHub Pages).
6. **Do NOT initialize** with a README, `.gitignore`, or License (we already have them!).
7. Click **Create repository**.

---

## 📤 Step 2: Push to GitHub

Open your terminal **inside** the `virtual-booth` folder and run these commands:

```bash
# 1. Add your remote GitHub URL (Replace <your_username> and <your_repo_name>)
git remote add origin https://github.com/<your_username>/<your_repo_name>.git

# 2. Rename branch to main (standard)
git branch -M main

# 3. Push to GitHub
git push -u origin main
```

---

## 🌐 Step 3: Deploy Live (Free & Easy)

### 🚀 Option A: GitHub Pages (Highly Recommended)
Since this is a static site (`index.html`), GitHub can host it for free directly!

1. Go to your GitHub repository.
2. Click **Settings** (top navbar).
3. On the left sidebar, click **Pages**.
4. Under **Build and deployment**:
   *   **Source**: Select `Deploy from a branch`.
   *   **Branch**: Select `main` and folder `/ (root)`.
5. Click **Save**.
6. **Wait 1-2 minutes.** Refresh the page. You will see a banner at the top:
   > 🎉 *Your site is live at https://<your_username>.github.io/<your_repo_name>/*

---

### 🚀 Option B: Vercel (Fastest & Analytics)
If you want slightly faster loading and nicer dashboards:

1. Go to [Vercel.com](https://vercel.com/) and sign up with GitHub.
2. Click **Add New** -> **Project**.
3. Import your newly created repository.
4. Click **Deploy**.
5. Your site is live in 20 seconds!

---

💡 **Tip:** Double-check that your model loaded correctly. If you see any errors, make sure the path `models/vision_2036_exhibition_booth` exists exactly as uploaded.
