import React, { useState, useEffect, useRef } from "react";
import axios from "axios";
import { 
  Briefcase, LayoutGrid, Plus, Link as LinkIcon, 
  UploadCloud, X, Trash2, Edit, ChevronDown, Loader,
  Package, Settings, Folder, Star, Image as ImageIcon, ArrowRight, Globe, Sparkles,
  ChevronLeft, ChevronRight, ZoomIn, Calendar, ExternalLink
} from "lucide-react";
import { API_BASE_URL } from '../../config/api';

const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');

  .portfolio-page { 
    background: linear-gradient(180deg, #f1f5f9 0%, #f8fafc 100%); 
    min-height: 100vh; 
    width: 100%;
    font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif; 
    padding: 24px 28px 60px 28px; 
    color: #0f172a;
    box-sizing: border-box;
    transition: background 0.25s ease, color 0.25s ease;
  }

  .portfolio-container {
    width: 100%;
    max-width: 100%;
    margin: 0;
  }

  .fade-in-up { animation: fadeInUp 0.5s cubic-bezier(0.16, 1, 0.3, 1) forwards; opacity: 0; transform: translateY(16px); }
  @keyframes fadeInUp { to { opacity: 1; transform: translateY(0); } }
  .delay-1 { animation-delay: 0.08s; }
  .delay-2 { animation-delay: 0.16s; }

  /* Hero Banner */
  .portfolio-banner { 
    background: linear-gradient(125deg, #1e1b4b 0%, #312e81 55%, #4c1d95 100%); 
    border-radius: 22px; 
    padding: 32px 36px; 
    position: relative; 
    overflow: hidden; 
    color: white; 
    display: flex; 
    align-items: center; 
    justify-content: space-between; 
    gap: 24px;
    box-shadow: 0 14px 32px -6px rgba(30, 27, 75, 0.25); 
  }
  .portfolio-banner::before {
    content: "";
    position: absolute;
    top: -60px;
    right: 8%;
    width: 280px;
    height: 280px;
    background: radial-gradient(circle, rgba(167, 139, 250, 0.22) 0%, transparent 70%);
    border-radius: 50%;
    pointer-events: none;
  }

  .banner-stat-pill {
    z-index: 2;
    background: rgba(255, 255, 255, 0.12);
    backdrop-filter: blur(12px);
    padding: 18px 28px;
    border-radius: 18px;
    border: 1px solid rgba(255, 255, 255, 0.2);
    display: flex;
    flex-direction: column;
    align-items: center;
    flex-shrink: 0;
  }

  /* Filter Toolbar */
  .portfolio-toolbar {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-top: 24px;
    gap: 14px;
    flex-wrap: wrap;
  }

  .tabs-container { 
    display: flex; 
    gap: 8px; 
    overflow-x: auto; 
    padding: 6px;
    background: #ffffff;
    border-radius: 16px;
    border: 1px solid #e2e8f0;
    box-shadow: 0 2px 10px rgba(15, 23, 42, 0.03);
    scrollbar-width: none; 
  }
  .tabs-container::-webkit-scrollbar { display: none; }

  .tab-btn { 
    display: inline-flex; 
    align-items: center; 
    gap: 7px; 
    padding: 9px 16px; 
    border-radius: 11px; 
    font-size: 13.5px; 
    font-weight: 600; 
    font-family: 'Inter', sans-serif;
    cursor: pointer; 
    border: none; 
    background: transparent; 
    color: #64748b; 
    white-space: nowrap; 
    transition: all 0.2s ease; 
  }
  .tab-btn:hover { background: #f8fafc; color: #0f172a; }
  .tab-btn.active { 
    background: linear-gradient(135deg, #4c1d95, #7c3aed); 
    color: white; 
    box-shadow: 0 4px 12px rgba(124, 58, 237, 0.25); 
  }

  .tab-count-badge {
    background: #f1f5f9;
    color: #475569;
    padding: 1px 7px;
    border-radius: 20px;
    font-size: 11px;
    font-weight: 700;
  }
  .tab-btn.active .tab-count-badge {
    background: rgba(255, 255, 255, 0.22);
    color: #ffffff;
  }

  .add-portfolio-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    background: linear-gradient(135deg, #4c1d95, #7c3aed);
    color: white;
    border: none;
    padding: 12px 22px;
    border-radius: 14px;
    font-size: 14px;
    font-weight: 600;
    font-family: 'Inter', sans-serif;
    cursor: pointer;
    box-shadow: 0 6px 16px rgba(124, 58, 237, 0.28);
    transition: all 0.2s ease;
    flex-shrink: 0;
  }
  .add-portfolio-btn:hover {
    transform: translateY(-1px);
    filter: brightness(1.05);
  }
  .add-portfolio-btn:active {
    transform: scale(0.98);
  }

  /* Full-Screen Responsive Portfolio Grid */
  .items-grid { 
    display: grid; 
    grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); 
    gap: 22px; 
    margin-top: 22px; 
    width: 100%;
  }
  .item-card { 
    background: #ffffff; 
    border-radius: 20px; 
    overflow: hidden; 
    border: 1px solid #e2e8f0; 
    box-shadow: 0 4px 20px -4px rgba(15, 23, 42, 0.04); 
    transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1); 
    position: relative; 
    display: flex; 
    flex-direction: column; 
    cursor: pointer; 
  }
  .item-card:hover { 
    box-shadow: 0 18px 34px -8px rgba(76, 29, 149, 0.14); 
    transform: translateY(-5px); 
    border-color: #c4b5fd;
  }
  .item-card-img-wrap {
    height: 195px;
    position: relative;
    overflow: hidden;
    background: linear-gradient(135deg, #ede9fe 0%, #e0e7ff 100%);
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .item-card-img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    transition: transform 0.5s ease;
    display: block;
  }
  .item-card:hover .item-card-img {
    transform: scale(1.06);
  }

  .card-category-chip {
    position: absolute;
    bottom: 12px;
    left: 12px;
    background: rgba(255, 255, 255, 0.94);
    backdrop-filter: blur(6px);
    padding: 4px 12px;
    border-radius: 20px;
    font-size: 11px;
    font-weight: 700;
    color: #4c1d95;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.12);
    z-index: 3;
  }

  .card-gallery-chip {
    position: absolute;
    bottom: 12px;
    right: 12px;
    background: rgba(15, 23, 42, 0.78);
    backdrop-filter: blur(6px);
    padding: 4px 10px;
    border-radius: 20px;
    font-size: 11px;
    font-weight: 600;
    color: #ffffff;
    display: inline-flex;
    align-items: center;
    gap: 4px;
    z-index: 3;
  }

  .item-card:hover .item-actions { opacity: 1; }
  .item-actions { 
    position: absolute; 
    top: 12px; 
    right: 12px; 
    display: flex; 
    gap: 6px; 
    opacity: 0; 
    transition: opacity 0.2s ease; 
    z-index: 10; 
  }
  .action-btn { 
    background: rgba(255, 255, 255, 0.95); 
    backdrop-filter: blur(6px);
    border: 1px solid rgba(226, 232, 240, 0.8); 
    border-radius: 10px; 
    width: 32px; 
    height: 32px; 
    display: flex; 
    align-items: center; 
    justify-content: center; 
    cursor: pointer; 
    box-shadow: 0 4px 10px rgba(0, 0, 0, 0.12); 
    color: #475569; 
    transition: all 0.2s; 
  }
  .action-btn:hover { color: #ef4444; background: #fee2e2; border-color: #fecaca; }
  .action-btn.edit:hover { color: #2563eb; background: #dbeafe; border-color: #bfdbfe; }

  .card-desc-fade {
    position: relative;
    margin: 0;
    font-size: 13.5px;
    color: #64748b;
    line-height: 1.55;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }

  .card-view-footer {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-top: 16px;
    padding-top: 12px;
    border-top: 1px solid #f1f5f9;
  }
  .card-view-label {
    font-size: 13px;
    font-weight: 700;
    color: #6d28d9;
  }
  .item-card:hover .card-view-arrow {
    background: #6d28d9 !important;
    color: #ffffff !important;
    transform: translateX(3px);
  }
  .card-view-arrow {
    width: 28px;
    height: 28px;
    border-radius: 50%;
    background: #f3e8ff;
    color: #6d28d9;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: all 0.25s ease;
  }

  .empty-portfolio-box {
    text-align: center;
    padding: 64px 20px;
    background: #ffffff;
    border-radius: 20px;
    border: 1.5px dashed #cbd5e1;
    margin-top: 22px;
  }
  
  /* Modals */
  .modal-overlay { 
    position: fixed; 
    inset: 0; 
    background: rgba(9, 13, 22, 0.78); 
    backdrop-filter: blur(8px); 
    display: flex; 
    align-items: center; 
    justify-content: center; 
    z-index: 1000; 
    padding: 18px; 
  }
  
  .view-modal-content { 
    background: #ffffff; 
    width: 100%; 
    max-width: 720px; 
    border-radius: 26px; 
    overflow: hidden; 
    animation: modalIn 0.3s cubic-bezier(0.16, 1, 0.3, 1); 
    display: flex; 
    flex-direction: column; 
    max-height: 90vh; 
    box-shadow: 0 30px 60px -12px rgba(0, 0, 0, 0.45);
    border: 1px solid rgba(255, 255, 255, 0.12);
  }

  .view-hero-banner {
    position: relative;
    height: 230px;
    background: #0f172a;
    flex-shrink: 0;
    overflow: hidden;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .view-hero-blur-bg {
    position: absolute;
    inset: -20px;
    background-size: cover;
    background-position: center;
    filter: blur(22px) brightness(0.45);
    transform: scale(1.1);
  }

  .view-hero-main-img {
    position: relative;
    z-index: 2;
    max-width: 88%;
    max-height: 85%;
    object-fit: contain;
    border-radius: 14px;
    box-shadow: 0 12px 30px rgba(0, 0, 0, 0.45);
    cursor: zoom-in;
    transition: transform 0.25s ease;
  }
  .view-hero-main-img:hover {
    transform: scale(1.02);
  }

  .view-modal-body {
    padding: 26px 32px 32px 32px;
    overflow-y: auto;
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 22px;
  }

  .view-header-row {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: 16px;
    padding-bottom: 18px;
    border-bottom: 1px solid #f1f5f9;
  }

  .view-section-label {
    margin: 0 0 10px 0;
    font-size: 12px;
    font-weight: 700;
    color: #64748b;
    display: flex;
    align-items: center;
    gap: 7px;
    text-transform: uppercase;
    letter-spacing: 0.06em;
  }

  .view-desc-card {
    margin: 0;
    font-size: 14.5px;
    color: #334155;
    line-height: 1.7;
    white-space: pre-wrap;
    background: #f8fafc;
    padding: 18px 20px;
    border-radius: 16px;
    border: 1px solid #e2e8f0;
  }

  .view-tag-pill {
    background: #f5f3ff;
    color: #5b21b6;
    padding: 5px 12px;
    border-radius: 20px;
    font-size: 12px;
    font-weight: 600;
    border: 1px solid #ddd6fe;
  }

  .view-gallery-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(145px, 1fr));
    gap: 12px;
  }

  .view-gallery-item {
    position: relative;
    height: 112px;
    border-radius: 14px;
    overflow: hidden;
    border: 1px solid #e2e8f0;
    cursor: pointer;
    background: #f1f5f9;
    transition: all 0.25s ease;
  }
  .view-gallery-item:hover {
    transform: translateY(-3px);
    box-shadow: 0 10px 20px -5px rgba(15, 23, 42, 0.15);
    border-color: #7c3aed;
  }
  .view-gallery-item img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
    transition: transform 0.35s ease;
  }
  .view-gallery-item:hover img {
    transform: scale(1.07);
  }
  .view-gallery-zoom-badge {
    position: absolute;
    bottom: 8px;
    right: 8px;
    width: 26px;
    height: 26px;
    border-radius: 8px;
    background: rgba(15, 23, 42, 0.72);
    backdrop-filter: blur(4px);
    color: #fff;
    display: flex;
    align-items: center;
    justify-content: center;
    opacity: 0;
    transition: opacity 0.2s ease;
  }
  .view-gallery-item:hover .view-gallery-zoom-badge {
    opacity: 1;
  }

  /* Lightbox Overlay */
  .lightbox-overlay {
    position: fixed;
    inset: 0;
    background: rgba(9, 13, 22, 0.92);
    backdrop-filter: blur(10px);
    z-index: 1200;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 20px;
    animation: fadeIn 0.2s ease-out;
  }
  @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }

  .lightbox-nav-btn {
    position: absolute;
    top: 50%;
    transform: translateY(-50%);
    width: 44px;
    height: 44px;
    border-radius: 50%;
    background: rgba(255, 255, 255, 0.14);
    border: 1px solid rgba(255, 255, 255, 0.25);
    color: #fff;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    transition: all 0.2s;
  }
  .lightbox-nav-btn:hover {
    background: rgba(255, 255, 255, 0.28);
  }

  .form-modal-content {
    background: #ffffff; 
    width: 100%; 
    max-width: 780px; 
    border-radius: 24px; 
    overflow: hidden; 
    animation: modalIn 0.3s cubic-bezier(0.16, 1, 0.3, 1); 
    display: flex; 
    flex-direction: column; 
    max-height: 90vh; 
    box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.35);
  }

  .form-modal-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 20px 26px;
    border-bottom: 1px solid #e2e8f0;
    background: #f8fafc;
  }

  .form-modal-footer {
    padding: 16px 26px;
    border-top: 1px solid #e2e8f0;
    display: flex;
    justify-content: flex-end;
    gap: 10px;
    background: #f8fafc;
  }

  @keyframes modalIn { from { opacity: 0; transform: scale(0.96) translateY(16px); } to { opacity: 1; transform: scale(1) translateY(0); } }
  
  .form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
  .input-group { display: flex; flex-direction: column; gap: 6px; }
  .input-group label { font-size: 13px; font-weight: 600; color: #334155; }
  .input-group label span { color: #ef4444; }
  .input-field { 
    width: 100%; 
    padding: 10px 14px; 
    border: 1.5px solid #cbd5e1; 
    border-radius: 12px; 
    font-size: 14px; 
    font-family: 'Inter', sans-serif;
    color: #0f172a;
    background: #f8fafc;
    outline: none; 
    transition: all 0.2s; 
    box-sizing: border-box;
  }
  .input-field:focus { 
    border-color: #7c3aed; 
    background: #ffffff;
    box-shadow: 0 0 0 3px rgba(124, 58, 237, 0.12);
  }
  .upload-box { 
    border: 1.5px dashed #cbd5e1; 
    border-radius: 14px; 
    padding: 18px; 
    text-align: center; 
    cursor: pointer; 
    background: #f8fafc; 
    transition: all 0.2s; 
  }
  .upload-box:hover { border-color: #7c3aed; background: #f5f3ff; }
  
  .gallery-thumb-wrap {
    position: relative;
    width: 64px;
    height: 64px;
    border-radius: 10px;
    overflow: hidden;
    border: 1px solid #e2e8f0;
    flex-shrink: 0;
  }
  .gallery-thumb { 
    width: 100%; 
    height: 100%; 
    object-fit: cover; 
    display: block;
  }
  .thumb-remove-btn {
    position: absolute;
    top: 3px;
    right: 3px;
    width: 18px;
    height: 18px;
    border-radius: 50%;
    background: rgba(15, 23, 42, 0.78);
    color: #fff;
    border: none;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    padding: 0;
  }
  .thumb-remove-btn:hover {
    background: #ef4444;
  }

  .modal-scroll::-webkit-scrollbar { width: 6px; }
  .modal-scroll::-webkit-scrollbar-track { background: transparent; }
  .modal-scroll::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 10px; }
  .modal-scroll::-webkit-scrollbar-thumb:hover { background: #94a3b8; }

  /* ================= DARK THEME SUPPORT ================= */
  [data-user-theme="dark"] .portfolio-page {
    background: #090d16 !important;
    color: #f8fafc !important;
  }

  [data-user-theme="dark"] .portfolio-banner {
    border: 1px solid #1e293b;
    box-shadow: 0 14px 32px -6px rgba(0, 0, 0, 0.55);
  }

  [data-user-theme="dark"] .tabs-container,
  [data-user-theme="dark"] .item-card,
  [data-user-theme="dark"] .empty-portfolio-box {
    background: #0f172a !important;
    border-color: #1e293b !important;
    box-shadow: 0 6px 20px rgba(0, 0, 0, 0.35) !important;
  }

  [data-user-theme="dark"] .item-card:hover {
    background: #131c31 !important;
    border-color: #4c1d95 !important;
  }

  [data-user-theme="dark"] .tab-btn {
    color: #94a3b8 !important;
  }
  [data-user-theme="dark"] .tab-btn:hover {
    background: #162032 !important;
    color: #f8fafc !important;
  }
  [data-user-theme="dark"] .tab-btn.active {
    color: #ffffff !important;
  }
  [data-user-theme="dark"] .tab-count-badge {
    background: #1e293b !important;
    color: #cbd5e1 !important;
  }

  [data-user-theme="dark"] .item-card-img-wrap {
    background: linear-gradient(135deg, #162032 0%, #1e1b4b 100%) !important;
  }

  [data-user-theme="dark"] .card-category-chip {
    background: rgba(15, 23, 42, 0.88) !important;
    color: #c4b5fd !important;
    border: 1px solid rgba(139, 92, 246, 0.32);
  }

  [data-user-theme="dark"] .action-btn {
    background: rgba(15, 23, 42, 0.88) !important;
    border-color: #334155 !important;
    color: #cbd5e1 !important;
  }

  [data-user-theme="dark"] .card-desc-fade {
    color: #94a3b8 !important;
  }

  [data-user-theme="dark"] .card-view-footer {
    border-top-color: #1e293b !important;
  }

  [data-user-theme="dark"] .card-view-label {
    color: #a78bfa !important;
  }

  [data-user-theme="dark"] .card-view-arrow {
    background: rgba(139, 92, 246, 0.18) !important;
    color: #c4b5fd !important;
  }

  /* Dark Mode Modals */
  [data-user-theme="dark"] .view-modal-content,
  [data-user-theme="dark"] .form-modal-content {
    background: #0f172a !important;
    border-color: #1e293b !important;
    color: #f8fafc !important;
  }

  [data-user-theme="dark"] .view-header-row {
    border-bottom-color: #1e293b !important;
  }

  [data-user-theme="dark"] .view-desc-card,
  [data-user-theme="dark"] .upload-box {
    background: #162032 !important;
    border-color: #263349 !important;
    color: #cbd5e1 !important;
  }

  [data-user-theme="dark"] .view-tag-pill {
    background: rgba(139, 92, 246, 0.18) !important;
    color: #c4b5fd !important;
    border-color: rgba(139, 92, 246, 0.3) !important;
  }

  [data-user-theme="dark"] .view-gallery-item {
    background: #162032 !important;
    border-color: #263349 !important;
  }

  [data-user-theme="dark"] .form-modal-header,
  [data-user-theme="dark"] .form-modal-footer {
    background: #162032 !important;
    border-color: #1e293b !important;
  }

  [data-user-theme="dark"] .input-group label {
    color: #cbd5e1 !important;
  }

  [data-user-theme="dark"] .portfolio-page h1,
  [data-user-theme="dark"] .portfolio-page h2,
  [data-user-theme="dark"] .portfolio-page h3,
  [data-user-theme="dark"] .portfolio-page h4 {
    color: #f8fafc !important;
  }

  @media (max-width: 768px) { 
    .portfolio-page { padding: 16px 12px 44px 12px; }
    .portfolio-banner { flex-direction: column; align-items: flex-start; padding: 22px 20px; gap: 18px; border-radius: 18px; } 
    .portfolio-banner h1 { font-size: 22px !important; }
    .banner-stat-pill { width: 100%; flex-direction: row; justify-content: space-between; padding: 14px 20px; box-sizing: border-box; }
    .banner-stat-pill span:first-child { font-size: 26px !important; }
    .banner-stat-pill span:last-child { margin-top: 0 !important; }
    .portfolio-toolbar { flex-direction: column; align-items: stretch; margin-top: 18px; }
    .tabs-container { width: 100%; box-sizing: border-box; border-radius: 14px; }
    .add-portfolio-btn { width: 100%; }
    .items-grid { grid-template-columns: 1fr; gap: 16px; margin-top: 16px; }
    .item-card-img-wrap { height: 175px; }
    .item-actions { opacity: 1; }
    .form-grid { grid-template-columns: 1fr; gap: 14px; } 
    .modal-overlay { padding: 12px; }
    .view-modal-content, .form-modal-content { max-height: 92vh; border-radius: 20px; }
    .view-hero-banner { height: 185px; }
    .view-modal-body { padding: 20px 18px 26px 18px; gap: 18px; }
    .view-header-row { flex-direction: column; align-items: stretch; gap: 12px; }
    .view-header-row h1 { font-size: 20px !important; }
    .view-visit-btn { width: 100%; justify-content: center; box-sizing: border-box; }
    .view-desc-card { padding: 14px 16px; font-size: 13.5px; }
    .view-gallery-grid { grid-template-columns: repeat(2, 1fr); gap: 10px; }
    .view-gallery-item { height: 100px; }
    .lightbox-nav-btn { width: 38px; height: 38px; }
  }
`;

// Safe Portfolio Cover Image with Clean Gradient Fallback
const PortfolioCoverImage = ({ src, alt }) => {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (!src || failed) {
    return (
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "8px", color: "#8b5cf6" }}>
        <div style={{ width: "52px", height: "52px", borderRadius: "16px", background: "rgba(139, 92, 246, 0.16)", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Briefcase size={24} />
        </div>
        <span style={{ fontSize: "12px", fontWeight: "600", opacity: 0.85 }}>{alt || "Showcase"}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      className="item-card-img"
      onError={() => setFailed(true)}
    />
  );
};

const UserPortfolio = () => {
  const [activeTab, setActiveTab] = useState("All");
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [selectedProject, setSelectedProject] = useState(null); 
  const [lightboxIndex, setLightboxIndex] = useState(null);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editId, setEditId] = useState(null); 
  const [formData, setFormData] = useState({ title: "", category: "Project", description: "", projectLink: "", tags: "", visibility: "Public" });
  
  const [coverImage, setCoverImage] = useState(null);
  const [coverPreview, setCoverPreview] = useState(null);
  const [galleryImages, setGalleryImages] = useState([]); 
  const [existingImage, setExistingImage] = useState(null);
  const [existingGallery, setExistingGallery] = useState([]);
  
  const coverInputRef = useRef(null);
  const galleryInputRef = useRef(null);

  const tabs = [
    { name: "All", icon: LayoutGrid },
    { name: "Product", icon: Package },
    { name: "Service", icon: Settings },
    { name: "Project", icon: Folder },
    { name: "Achievement", icon: Star },
    { name: "Gallery", icon: ImageIcon },
  ];

  const fetchProjects = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get(`${API_BASE_URL}/api/user/projects`, { headers: { Authorization: `Bearer ${token}` } });
      setItems(res.data);
    } catch (error) {
      console.error("Error fetching projects:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchProjects(); }, []);

  const handleInputChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleCoverSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      setCoverImage(file);
      setCoverPreview(URL.createObjectURL(file));
    }
  };

  const handleGallerySelect = (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    const newEntries = files.map(file => ({
      file,
      preview: URL.createObjectURL(file)
    }));

    setGalleryImages(prev => [...prev, ...newEntries]);
    e.target.value = "";
  };

  const removeNewGalleryImage = (index) => {
    setGalleryImages(prev => {
      const target = prev[index];
      if (target?.preview) URL.revokeObjectURL(target.preview);
      return prev.filter((_, idx) => idx !== index);
    });
  };

  const removeExistingGalleryImage = (index) => {
    setExistingGallery(prev => prev.filter((_, idx) => idx !== index));
  };

  const handleOpenAdd = () => {
    setEditId(null);
    setFormData({ title: "", category: "Project", description: "", projectLink: "", tags: "", visibility: "Public" });
    setCoverImage(null);
    setCoverPreview(null);
    setGalleryImages([]);
    setExistingImage(null);
    setExistingGallery([]);
    setIsFormModalOpen(true);
  };

  const handleOpenEdit = (e, item) => {
    e.stopPropagation(); 
    setEditId(item.id);
    setFormData({
      title: item.title || "", category: item.category || "Project", description: item.description || "",
      projectLink: item.projectLink || "", tags: item.tags || "", visibility: item.visibility || "Public"
    });
    setExistingImage(item.imageUrl);
    setExistingGallery(item.galleryImages ? item.galleryImages.split(',').map(s => s.trim()).filter(Boolean) : []);
    setCoverImage(null);
    setCoverPreview(null);
    setGalleryImages([]);
    setIsFormModalOpen(true);
  };

  const handleSave = async () => {
    if (!formData.title || !formData.description) return alert("Title and Description are required.");
    
    setIsSubmitting(true);
    try {
      const token = localStorage.getItem("token");
      const data = new FormData();
      
      Object.keys(formData).forEach(key => data.append(key, formData[key]));
      if (coverImage) data.append("image", coverImage);

      if (editId) {
        data.append("existingGallery", existingGallery.join(","));
      }

      galleryImages.forEach(item => {
        data.append("gallery", item.file);
      });

      const config = { headers: { Authorization: `Bearer ${token}` } };

      if (editId) {
        await axios.put(`${API_BASE_URL}/api/user/projects/${editId}`, data, config);
      } else {
        await axios.post(`${API_BASE_URL}/api/user/projects`, data, config);
      }
      
      setIsFormModalOpen(false);
      fetchProjects(); 
    } catch (error) {
      console.error("Save Error:", error.response?.data || error.message); 
      alert(error.response?.data?.error || "Failed to save.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (e, id) => {
    e.stopPropagation();
    if (!window.confirm("Delete this item?")) return;
    try {
      const token = localStorage.getItem("token");
      await axios.delete(`${API_BASE_URL}/api/user/projects/${id}`, { headers: { Authorization: `Bearer ${token}` } });
      fetchProjects(); 
    } catch (error) { alert("Failed to delete."); }
  };

  const getSafeImageUrl = (url) => {
    if (!url) return null;
    if (url.startsWith("http") || url.startsWith("blob")) return url;
    return `${API_BASE_URL}${url.startsWith('/') ? '' : '/'}${url}`;
  };

  const parseTags = (rawTags) => {
    if (!rawTags) return [];
    if (rawTags.includes(",")) {
      return rawTags.split(",").map(t => t.replace(/^#/, "").trim()).filter(Boolean);
    }
    if (rawTags.includes("#")) {
      return rawTags.split("#").map(t => t.trim()).filter(Boolean);
    }
    return [rawTags.trim()];
  };

  const filteredItems = activeTab === "All" ? items : items.filter(item => item.category === activeTab);

  const selectedAllImages = selectedProject
    ? [
        ...(selectedProject.imageUrl ? [getSafeImageUrl(selectedProject.imageUrl)] : []),
        ...(selectedProject.galleryImages
          ? selectedProject.galleryImages.split(",").map(s => s.trim()).filter(Boolean).map(getSafeImageUrl)
          : [])
      ].filter(Boolean)
    : [];

  return (
    <>
      <style>{styles}</style>
      <div className="portfolio-page">
        <div className="portfolio-container">
          
          {/* Hero Banner */}
          <div className="portfolio-banner fade-in-up">
            <div style={{ zIndex: 2 }}>
              <div style={{ display: "flex", alignItems: "center", gap: "14px", marginBottom: "12px" }}>
                <div style={{ background: "rgba(255,255,255,0.14)", padding: "12px", borderRadius: "14px", backdropFilter: "blur(10px)", border: "1px solid rgba(255,255,255,0.18)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <Briefcase size={26} color="#c4b5fd" />
                </div>
                <div>
                  <div style={{ display: "inline-flex", alignItems: "center", gap: "5px", fontSize: "11.5px", fontWeight: "700", color: "#c4b5fd", textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: "2px" }}>
                    <Sparkles size={12} /> Founder Showcase
                  </div>
                  <h1 style={{ margin: 0, fontSize: "28px", fontWeight: "800", letterSpacing: "-0.02em", color: "#ffffff" }}>My Portfolio</h1>
                </div>
              </div>
              <p style={{ margin: 0, fontSize: "14.5px", color: "#cbd5e1", maxWidth: "540px", lineHeight: "1.6" }}>
                Showcase your products, services, projects and achievements to build credibility across the community.
              </p>
            </div>

            <div className="banner-stat-pill">
              <span style={{ fontSize: "34px", fontWeight: "800", color: "#fff", lineHeight: "1" }}>{filteredItems.length}</span>
              <span style={{ fontSize: "11.5px", fontWeight: "700", color: "#ddd6fe", textTransform: "uppercase", letterSpacing: "0.08em", marginTop: "6px" }}>
                {activeTab === "All" ? "Total Showcases" : `${activeTab}s`}
              </span>
            </div>
          </div>

          {/* Tabs & Add Button */}
          <div className="portfolio-toolbar fade-in-up delay-1">
            <div className="tabs-container">
              {tabs.map((tab) => {
                const count = tab.name === "All" ? items.length : items.filter(i => i.category === tab.name).length;
                return (
                  <button key={tab.name} className={`tab-btn ${activeTab === tab.name ? 'active' : ''}`} onClick={() => setActiveTab(tab.name)}>
                    <tab.icon size={15} /> 
                    <span>{tab.name === "All" ? "All Items" : `${tab.name}s`}</span>
                    <span className="tab-count-badge">{count}</span>
                  </button>
                );
              })}
            </div>
            <button onClick={handleOpenAdd} className="add-portfolio-btn">
              <Plus size={18} /> Add Portfolio
            </button>
          </div>

          {/* Full-Screen Portfolio Grid */}
          <div className="fade-in-up delay-2">
            {loading ? (
              <div style={{ textAlign: "center", padding: "60px 20px" }}><Loader className="animate-spin" size={32} color="#7c3aed" /></div>
            ) : filteredItems.length > 0 ? (
              <div className="items-grid">
                {filteredItems.map(item => {
                  const galleryCount = item.galleryImages ? item.galleryImages.split(',').filter(Boolean).length : 0;
                  return (
                    <div key={item.id} className="item-card" onClick={() => { setSelectedProject(item); setLightboxIndex(null); }}>
                      
                      {/* Cover Image */}
                      <div className="item-card-img-wrap">
                        <PortfolioCoverImage src={getSafeImageUrl(item.imageUrl)} alt={item.title} />
                        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to top, rgba(15, 23, 42, 0.5) 0%, transparent 55%)", pointerEvents: "none" }}></div>
                        
                        <span className="card-category-chip">
                          {item.category || "Project"}
                        </span>

                        {galleryCount > 0 && (
                          <span className="card-gallery-chip">
                            <ImageIcon size={12} /> +{galleryCount}
                          </span>
                        )}
                        
                        <div className="item-actions">
                          <button onClick={(e) => handleOpenEdit(e, item)} className="action-btn edit" title="Edit"><Edit size={14} /></button>
                          <button onClick={(e) => handleDelete(e, item.id)} className="action-btn" title="Delete"><Trash2 size={14} /></button>
                        </div>
                      </div>
                      
                      {/* Card Body */}
                      <div style={{ padding: "18px 20px", display: "flex", flexDirection: "column", flex: 1 }}>
                        <h4 style={{ margin: "0 0 8px 0", fontSize: "17px", fontWeight: "700", lineHeight: "1.35", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                          {item.title}
                        </h4>
                        
                        <p className="card-desc-fade" style={{ flex: 1 }}>
                          {item.description}
                        </p>

                        <div className="card-view-footer">
                          <span className="card-view-label">
                            View full details
                          </span>
                          <div className="card-view-arrow">
                            <ArrowRight size={14} />
                          </div>
                        </div>
                      </div>

                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="empty-portfolio-box">
                <div style={{ width: "60px", height: "60px", borderRadius: "18px", background: "rgba(139, 92, 246, 0.16)", color: "#8b5cf6", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 14px auto" }}>
                  <Briefcase size={28} />
                </div>
                <h3 style={{ margin: "0 0 6px 0", fontSize: "18px", fontWeight: "700" }}>No items found in {activeTab}</h3>
                <p style={{ margin: "0 0 18px 0", fontSize: "13.5px", color: "#94a3b8" }}>Start building your showcase by adding your first portfolio entry.</p>
                <button onClick={handleOpenAdd} className="add-portfolio-btn" style={{ padding: "10px 20px", fontSize: "13.5px" }}>
                  <Plus size={16} /> Add First Item
                </button>
              </div>
            )}
          </div>
        </div>

        {/* FULL DETAILS MODAL */}
        {selectedProject && (
          <div className="modal-overlay" onClick={() => setSelectedProject(null)}>
            <div className="view-modal-content" onClick={(e) => e.stopPropagation()}>
              
              {/* Hero Image */}
              <div className="view-hero-banner">
                {selectedProject.imageUrl && (
                  <div 
                    className="view-hero-blur-bg" 
                    style={{ backgroundImage: `url(${getSafeImageUrl(selectedProject.imageUrl)})` }}
                  />
                )}
                {selectedProject.imageUrl ? (
                  <img 
                    src={getSafeImageUrl(selectedProject.imageUrl)} 
                    alt={selectedProject.title} 
                    className="view-hero-main-img"
                    onClick={() => setLightboxIndex(0)}
                    onError={(e) => { e.target.style.display = "none"; }}
                    title="Click to zoom"
                  />
                ) : (
                  <Briefcase size={42} color="#8b5cf6" />
                )}
                
                <button 
                  onClick={() => setSelectedProject(null)} 
                  style={{ position: "absolute", top: "14px", right: "14px", background: "rgba(15, 23, 42, 0.78)", color: "#ffffff", backdropFilter: "blur(6px)", border: "1px solid rgba(255,255,255,0.2)", borderRadius: "50%", width: "36px", height: "36px", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", zIndex: 10 }}
                >
                  <X size={18} />
                </button>
              </div>

              {/* Scrollable Modal Body */}
              <div className="modal-scroll view-modal-body">
                
                <div className="view-header-row">
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap", marginBottom: "8px" }}>
                      <span className="view-tag-pill" style={{ textTransform: "uppercase", letterSpacing: "0.05em", fontSize: "11.5px", fontWeight: "700" }}>
                        {selectedProject.category || "Project"}
                      </span>
                      {selectedProject.createdAt && (
                        <span style={{ display: "inline-flex", alignItems: "center", gap: "4px", fontSize: "12px", color: "#94a3b8", fontWeight: "500" }}>
                          <Calendar size={12} /> {new Date(selectedProject.createdAt).toLocaleDateString()}
                        </span>
                      )}
                    </div>
                    <h1 style={{ margin: 0, fontSize: "24px", fontWeight: "800", lineHeight: "1.25", letterSpacing: "-0.02em", wordBreak: "break-word" }}>
                      {selectedProject.title}
                    </h1>
                  </div>
                  
                  {selectedProject.projectLink && (
                    <a 
                      href={selectedProject.projectLink.startsWith("http") ? selectedProject.projectLink : `https://${selectedProject.projectLink}`} 
                      target="_blank" 
                      rel="noreferrer" 
                      className="view-visit-btn"
                      style={{ display: "inline-flex", alignItems: "center", gap: "7px", background: "linear-gradient(135deg, #4c1d95, #7c3aed)", color: "white", padding: "11px 18px", borderRadius: "12px", fontSize: "13.5px", fontWeight: "600", textDecoration: "none", boxShadow: "0 6px 16px rgba(124, 58, 237, 0.28)", flexShrink: 0 }}
                    >
                      <Globe size={15} /> Visit Website <ExternalLink size={13} />
                    </a>
                  )}
                </div>

                {parseTags(selectedProject.tags).length > 0 && (
                  <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                    {parseTags(selectedProject.tags).map((tag, idx) => (
                      <span key={idx} className="view-tag-pill">
                        #{tag}
                      </span>
                    ))}
                  </div>
                )}

                <div>
                  <h3 className="view-section-label">
                    <LayoutGrid size={14} color="#8b5cf6" /> Overview & Details
                  </h3>
                  <p className="view-desc-card">
                    {selectedProject.description}
                  </p>
                </div>

                {selectedProject.galleryImages && selectedProject.galleryImages.split(',').filter(Boolean).length > 0 && (
                  <div>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" }}>
                      <h3 className="view-section-label" style={{ margin: 0 }}>
                        <ImageIcon size={14} color="#8b5cf6" /> Project Gallery ({selectedProject.galleryImages.split(',').filter(Boolean).length})
                      </h3>
                      <span style={{ fontSize: "11.5px", color: "#94a3b8", fontWeight: "500" }}>Tap any image to preview</span>
                    </div>
                    <div className="view-gallery-grid">
                      {selectedProject.galleryImages.split(',').filter(Boolean).map((img, idx) => {
                        const imgOffset = selectedProject.imageUrl ? idx + 1 : idx;
                        return (
                          <div 
                            key={idx} 
                            className="view-gallery-item"
                            onClick={() => setLightboxIndex(imgOffset)}
                          >
                            <img src={getSafeImageUrl(img.trim())} alt={`Gallery ${idx + 1}`} />
                            <div className="view-gallery-zoom-badge">
                              <ZoomIn size={13} />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

              </div>
            </div>
          </div>
        )}

        {/* FULL-SCREEN IMAGE LIGHTBOX */}
        {selectedProject && lightboxIndex !== null && selectedAllImages[lightboxIndex] && (
          <div className="lightbox-overlay" onClick={() => setLightboxIndex(null)}>
            <button
              onClick={() => setLightboxIndex(null)}
              style={{ position: "absolute", top: "20px", right: "20px", width: "42px", height: "42px", borderRadius: "50%", background: "rgba(255,255,255,0.16)", border: "1px solid rgba(255,255,255,0.25)", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", zIndex: 10 }}
            >
              <X size={20} />
            </button>

            {selectedAllImages.length > 1 && (
              <>
                <button
                  className="lightbox-nav-btn"
                  style={{ left: "16px" }}
                  onClick={(e) => {
                    e.stopPropagation();
                    setLightboxIndex((lightboxIndex - 1 + selectedAllImages.length) % selectedAllImages.length);
                  }}
                >
                  <ChevronLeft size={22} />
                </button>
                <button
                  className="lightbox-nav-btn"
                  style={{ right: "16px" }}
                  onClick={(e) => {
                    e.stopPropagation();
                    setLightboxIndex((lightboxIndex + 1) % selectedAllImages.length);
                  }}
                >
                  <ChevronRight size={22} />
                </button>
              </>
            )}

            <div onClick={(e) => e.stopPropagation()} style={{ maxWidth: "90vw", maxHeight: "85vh", display: "flex", flexDirection: "column", alignItems: "center", gap: "12px" }}>
              <img 
                src={selectedAllImages[lightboxIndex]} 
                alt="Preview" 
                style={{ maxWidth: "100%", maxHeight: "78vh", borderRadius: "14px", objectFit: "contain", boxShadow: "0 20px 50px rgba(0,0,0,0.6)" }} 
              />
              <span style={{ background: "rgba(255,255,255,0.14)", color: "#e2e8f0", padding: "5px 14px", borderRadius: "20px", fontSize: "12.5px", fontWeight: "600" }}>
                Image {lightboxIndex + 1} of {selectedAllImages.length}
              </span>
            </div>
          </div>
        )}

        {/* ADD / EDIT MODAL */}
        {isFormModalOpen && (
          <div className="modal-overlay" onClick={() => setIsFormModalOpen(false)}>
            <div className="form-modal-content" onClick={(e) => e.stopPropagation()}>
              <div className="form-modal-header">
                <h2 style={{ margin: 0, fontSize: "18px", fontWeight: "800", display: "flex", alignItems: "center", gap: "10px" }}>
                  <div style={{ width: "34px", height: "34px", borderRadius: "10px", background: "rgba(139, 92, 246, 0.16)", color: "#8b5cf6", display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <LayoutGrid size={18} />
                  </div>
                  {editId ? "Edit Portfolio Item" : "Add Portfolio Item"}
                </h2>
                <button onClick={() => setIsFormModalOpen(false)} style={{ background: "rgba(148, 163, 184, 0.2)", border: "none", borderRadius: "50%", width: "32px", height: "32px", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", color: "#94a3b8" }}><X size={17} /></button>
              </div>

              <div className="modal-scroll" style={{ padding: "24px 26px", overflowY: "auto" }}>
                <div className="form-grid">
                  <div style={{ display: "flex", flexDirection: "column", gap: "15px" }}>
                    <div className="input-group">
                      <label>Portfolio Title <span>*</span></label>
                      <input type="text" name="title" value={formData.title} onChange={handleInputChange} className="input-field" placeholder="Enter portfolio title" />
                    </div>
                    <div className="input-group">
                      <label>Category <span>*</span></label>
                      <div style={{ position: "relative" }}>
                        <select name="category" value={formData.category} onChange={handleInputChange} className="input-field" style={{ appearance: "none" }}>
                          <option value="Project">Project</option>
                          <option value="Product">Product</option>
                          <option value="Service">Service</option>
                          <option value="Achievement">Achievement</option>
                        </select>
                        <ChevronDown size={16} style={{ position: "absolute", right: "14px", top: "13px", color: "#94a3b8", pointerEvents: "none" }} />
                      </div>
                    </div>
                    <div className="input-group">
                      <label>Description <span>*</span></label>
                      <textarea name="description" value={formData.description} onChange={handleInputChange} className="input-field" placeholder="Describe your item..." style={{ minHeight: "90px", resize: "vertical" }}></textarea>
                    </div>
                    <div className="input-group">
                      <label>Website URL (Optional)</label>
                      <div style={{ position: "relative" }}>
                        <LinkIcon size={16} style={{ position: "absolute", left: "13px", top: "13px", color: "#94a3b8" }} />
                        <input type="text" name="projectLink" value={formData.projectLink} onChange={handleInputChange} className="input-field" placeholder="https://example.com" style={{ paddingLeft: "38px" }} />
                      </div>
                    </div>
                    <div className="input-group">
                      <label>Tags (Separate with commas)</label>
                      <input type="text" name="tags" value={formData.tags} onChange={handleInputChange} className="input-field" placeholder="e.g. React, Python, SaaS, Web Design" />
                    </div>
                  </div>

                  <div style={{ display: "flex", flexDirection: "column", gap: "15px" }}>
                    {/* Cover Image */}
                    <div className="input-group">
                      <label>Cover Image { !editId && <span>*</span> }</label>
                      <input type="file" ref={coverInputRef} onChange={handleCoverSelect} style={{ display: "none" }} accept="image/*" />
                      <div className="upload-box" onClick={() => coverInputRef.current.click()}>
                        {coverPreview ? (
                          <>
                            <img src={coverPreview} alt="Preview" style={{ width: "100%", height: "85px", objectFit: "cover", borderRadius: "10px", marginBottom: "6px" }} />
                            <p style={{ margin: 0, fontSize: "12px", fontWeight: "600", color: "#8b5cf6" }}>✓ {coverImage?.name} (Click to change)</p>
                          </>
                        ) : existingImage ? (
                          <>
                            <img src={getSafeImageUrl(existingImage)} alt="Current" style={{ width: "100%", height: "85px", objectFit: "cover", borderRadius: "10px", marginBottom: "6px" }} />
                            <p style={{ margin: 0, fontSize: "12px", color: "#94a3b8" }}>Click to change cover</p>
                          </>
                        ) : (
                          <>
                            <UploadCloud size={26} color="#8b5cf6" />
                            <p style={{ margin: "6px 0 0 0", fontSize: "13.5px", fontWeight: "600" }}>Upload Cover Image</p>
                            <p style={{ margin: "2px 0 0 0", fontSize: "11.5px", color: "#94a3b8" }}>PNG, JPG or WEBP</p>
                          </>
                        )}
                      </div>
                    </div>

                    {/* Multiple Gallery Images */}
                    <div className="input-group">
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <label>Gallery Images (Optional)</label>
                        {(galleryImages.length + existingGallery.length) > 0 && (
                          <span className="view-tag-pill" style={{ padding: "2px 8px", fontSize: "11.5px", fontWeight: "700" }}>
                            {galleryImages.length + existingGallery.length} selected
                          </span>
                        )}
                      </div>
                      <input type="file" multiple ref={galleryInputRef} onChange={handleGallerySelect} style={{ display: "none" }} accept="image/*" />
                      <div className="upload-box" onClick={() => galleryInputRef.current.click()}>
                        <ImageIcon size={26} color="#8b5cf6" />
                        <p style={{ margin: "6px 0 0 0", fontSize: "13.5px", fontWeight: "600" }}>Add Gallery Images</p>
                        <p style={{ margin: "2px 0 0 0", fontSize: "11.5px", color: "#94a3b8" }}>Select multiple images at once or add in batches</p>
                      </div>
                      
                      {(galleryImages.length > 0 || existingGallery.length > 0) && (
                        <div style={{ display: "flex", gap: "8px", marginTop: "10px", flexWrap: "wrap" }}>
                          {existingGallery.map((url, i) => (
                            <div key={`existing-${i}`} className="gallery-thumb-wrap">
                              <img src={getSafeImageUrl(url)} className="gallery-thumb" alt="gal" />
                              <button type="button" className="thumb-remove-btn" onClick={() => removeExistingGalleryImage(i)} title="Remove">
                                <X size={11} />
                              </button>
                            </div>
                          ))}
                          {galleryImages.map((item, i) => (
                            <div key={`new-${i}`} className="gallery-thumb-wrap">
                              <img src={item.preview} className="gallery-thumb" alt="preview" />
                              <button type="button" className="thumb-remove-btn" onClick={() => removeNewGalleryImage(i)} title="Remove">
                                <X size={11} />
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                  </div>
                </div>
              </div>

              <div className="form-modal-footer">
                <button onClick={() => setIsFormModalOpen(false)} style={{ padding: "10px 20px", borderRadius: "12px", border: "1px solid rgba(148, 163, 184, 0.3)", background: "transparent", color: "inherit", fontSize: "14px", fontWeight: "600", fontFamily: "'Inter', sans-serif", cursor: "pointer" }}>Cancel</button>
                <button onClick={handleSave} disabled={isSubmitting} style={{ display: "flex", alignItems: "center", gap: "6px", padding: "10px 22px", borderRadius: "12px", border: "none", background: "linear-gradient(135deg, #4c1d95, #7c3aed)", color: "white", fontSize: "14px", fontWeight: "600", fontFamily: "'Inter', sans-serif", cursor: "pointer", opacity: isSubmitting ? 0.7 : 1, boxShadow: "0 4px 12px rgba(124, 58, 237, 0.25)" }}>
                  {isSubmitting ? "Saving..." : (editId ? "Update" : "Publish")}
                </button>
              </div>
            </div>
          </div>
        )}

      </div>
    </>
  );
};

export default UserPortfolio;