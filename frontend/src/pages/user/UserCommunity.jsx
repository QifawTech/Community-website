import React, { useState, useEffect, useRef } from "react";
import axios from "axios";
import { 
  ThumbsUp, MessageCircle, Plus, Send, X, 
  ChevronLeft, ChevronRight, Users, LayoutList, LayoutGrid, Filter,
  Sparkles, FileText, Image as ImageIcon, Briefcase, Rocket, Globe
} from "lucide-react";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";
import { API_BASE_URL } from '../../config/api';

const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');

  .community-page {
    background: linear-gradient(180deg, #f1f5f9 0%, #f8fafc 100%);
    min-height: 100vh;
    padding: 28px 24px 60px 24px;
    font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
    color: #0f172a;
    box-sizing: border-box;
    transition: background 0.25s ease, color 0.25s ease;
  }

  .community-container {
    max-width: 1180px;
    margin: 0 auto;
  }

  .fade-in-up { animation: fadeInUp 0.5s cubic-bezier(0.16, 1, 0.3, 1) forwards; opacity: 0; transform: translateY(16px); }
  @keyframes fadeInUp { to { opacity: 1; transform: translateY(0); } }
  .delay-1 { animation-delay: 0.08s; }
  .delay-2 { animation-delay: 0.16s; }

  /* Hero Banner */
  .community-banner {
    background: linear-gradient(125deg, #1e1b4b 0%, #312e81 55%, #4c1d95 100%);
    border-radius: 22px;
    padding: 28px 34px;
    color: #ffffff;
    margin-bottom: 24px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 20px;
    position: relative;
    overflow: hidden;
    box-shadow: 0 14px 32px -6px rgba(30, 27, 75, 0.25);
  }
  .community-banner::before {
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

  .create-post-cta {
    z-index: 2;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    padding: 12px 22px;
    background: #ffffff;
    color: #4c1d95;
    border: none;
    border-radius: 14px;
    font-weight: 700;
    font-size: 14px;
    font-family: 'Inter', sans-serif;
    cursor: pointer;
    box-shadow: 0 8px 20px rgba(15, 23, 42, 0.2);
    transition: all 0.2s ease;
    flex-shrink: 0;
  }
  .create-post-cta:hover {
    transform: translateY(-2px);
    background: #f5f3ff;
  }
  .create-post-cta:active {
    transform: scale(0.98);
  }

  /* Toolbar (Tabs + Date Filter) */
  .community-toolbar {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 22px;
    gap: 14px;
    flex-wrap: wrap;
  }

  .view-tabs-group {
    display: inline-flex;
    background: #ffffff;
    border-radius: 14px;
    padding: 5px;
    border: 1px solid #e2e8f0;
    box-shadow: 0 2px 10px rgba(15, 23, 42, 0.03);
    gap: 6px;
  }

  .view-tab-btn {
    padding: 9px 16px;
    border-radius: 10px;
    border: none;
    font-weight: 600;
    font-size: 13.5px;
    font-family: 'Inter', sans-serif;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    gap: 7px;
    transition: all 0.2s ease;
  }
  .view-tab-btn.active {
    background: linear-gradient(135deg, #4c1d95, #7c3aed);
    color: #ffffff;
    box-shadow: 0 4px 12px rgba(124, 58, 237, 0.25);
  }
  .view-tab-btn.inactive {
    background: transparent;
    color: #64748b;
  }
  .view-tab-btn.inactive:hover {
    background: #f8fafc;
    color: #0f172a;
  }

  .tab-count-pill {
    padding: 1px 7px;
    border-radius: 20px;
    font-size: 11px;
    font-weight: 700;
  }
  .tab-count-pill.active {
    background: rgba(255, 255, 255, 0.22);
    color: #ffffff;
  }
  .tab-count-pill.inactive {
    background: #f1f5f9;
    color: #475569;
  }

  .date-filter-box {
    display: inline-flex;
    align-items: center;
    gap: 10px;
    background: #ffffff;
    padding: 7px 14px;
    border-radius: 14px;
    border: 1px solid #e2e8f0;
    box-shadow: 0 2px 10px rgba(15, 23, 42, 0.03);
  }

  .date-input-modern {
    padding: 6px 10px;
    border-radius: 9px;
    border: 1.5px solid #cbd5e1;
    outline: none;
    font-size: 13px;
    font-family: 'Inter', sans-serif;
    color: #0f172a;
    background: #f8fafc;
    cursor: pointer;
    transition: border-color 0.2s;
  }
  .date-input-modern:focus {
    border-color: #7c3aed;
    background: #ffffff;
  }

  /* Semantic Post Type Badges */
  .post-type-badge {
    font-size: 11.5px;
    padding: 4px 11px;
    border-radius: 20px;
    font-weight: 700;
    display: inline-block;
    white-space: nowrap;
    flex-shrink: 0;
  }
  .post-type-badge.general {
    background: #f3e8ff;
    color: #6d28d9;
    border: 1px solid #ddd6fe;
  }
  .post-type-badge.requirement {
    background: #fff7ed;
    color: #ea580c;
    border: 1px solid #fed7aa;
  }
  .post-type-badge.opportunity {
    background: #ecfdf5;
    color: #059669;
    border: 1px solid #a7f3d0;
  }

  /* ================= DESKTOP 2-COLUMN FEED LAYOUT ================= */
  .feed-desktop-layout {
    display: grid;
    grid-template-columns: minmax(0, 1.85fr) 320px;
    gap: 24px;
    align-items: start;
  }

  .feed-main-column {
    display: flex;
    flex-direction: column;
    gap: 18px;
    min-width: 0;
  }

  .feed-sidebar-column {
    display: flex;
    flex-direction: column;
    gap: 18px;
    position: sticky;
    top: 88px;
  }

  .sidebar-widget {
    background: #ffffff;
    border-radius: 20px;
    padding: 20px;
    border: 1px solid #e2e8f0;
    box-shadow: 0 4px 20px -4px rgba(15, 23, 42, 0.04);
  }

  .sidebar-cta-widget {
    background: linear-gradient(180deg, #ffffff 0%, #faf5ff 100%);
  }

  .topic-filter-btn {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 10px 12px;
    border-radius: 12px;
    border: 1px solid transparent;
    background: transparent;
    color: #334155;
    font-size: 13.5px;
    font-weight: 600;
    font-family: 'Inter', sans-serif;
    cursor: pointer;
    transition: all 0.15s ease;
    width: 100%;
  }
  .topic-filter-btn:hover {
    background: #f8fafc;
  }
  .topic-filter-btn.active {
    background: #f5f3ff;
    color: #5b21b6;
    font-weight: 700;
    border-color: #ddd6fe;
  }

  .topic-count-pill {
    background: #f1f5f9;
    color: #64748b;
    padding: 2px 8px;
    border-radius: 20px;
    font-size: 11.5px;
    font-weight: 700;
  }
  .topic-filter-btn.active .topic-count-pill {
    background: #ede9fe;
    color: #5b21b6;
  }

  /* Quick Composer Bar */
  .quick-composer-card {
    background: #ffffff;
    border-radius: 18px;
    padding: 14px 18px;
    border: 1px solid #e2e8f0;
    box-shadow: 0 4px 16px -4px rgba(15, 23, 42, 0.04);
    display: flex;
    align-items: center;
    gap: 12px;
    cursor: pointer;
    transition: all 0.2s ease;
  }
  .quick-composer-card:hover {
    border-color: #c4b5fd;
    box-shadow: 0 8px 22px -6px rgba(124, 58, 237, 0.12);
  }

  .composer-placeholder-pill {
    flex: 1;
    background: #f8fafc;
    border: 1px solid #e2e8f0;
    border-radius: 24px;
    padding: 10px 16px;
    font-size: 13.5px;
    color: #64748b;
    font-weight: 500;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .composer-photo-chip {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    background: #f3e8ff;
    color: #6b21a8;
    border: 1px solid #ddd6fe;
    padding: 8px 13px;
    border-radius: 12px;
    font-size: 12.5px;
    font-weight: 700;
    flex-shrink: 0;
  }

  /* Mobile Horizontal Category Chips */
  .mobile-type-chips {
    display: none;
    gap: 8px;
    overflow-x: auto;
    padding-bottom: 4px;
    scrollbar-width: none;
  }
  .mobile-type-chips::-webkit-scrollbar { display: none; }

  .mobile-chip-btn {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 7px 14px;
    border-radius: 20px;
    border: 1px solid #e2e8f0;
    background: #ffffff;
    color: #475569;
    font-size: 12.5px;
    font-weight: 600;
    font-family: 'Inter', sans-serif;
    white-space: nowrap;
    cursor: pointer;
  }
  .mobile-chip-btn.active {
    border-color: transparent;
    background: linear-gradient(135deg, #4c1d95, #7c3aed);
    color: #ffffff;
  }

  /* Editorial Single-Column Feed Post Card */
  .feed-post-card {
    background: #ffffff;
    border-radius: 20px;
    padding: 22px 24px;
    box-shadow: 0 4px 20px -4px rgba(15, 23, 42, 0.04);
    border: 1px solid #e2e8f0;
    display: flex;
    flex-direction: column;
    transition: all 0.25s ease;
  }
  .feed-post-card:hover {
    border-color: #cbd5e1;
    box-shadow: 0 12px 28px -8px rgba(15, 23, 42, 0.08);
  }

  .post-body-text {
    font-size: 14.5px;
    line-height: 1.65;
    color: #1e293b;
    word-break: break-word;
  }
  .post-body-text.clamped {
    display: -webkit-box;
    -webkit-line-clamp: 4;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }
  .post-body-text h1, .post-body-text h2, .post-body-text h3 {
    font-size: 16.5px;
    font-weight: 700;
    margin: 0 0 6px 0;
    color: #0f172a;
  }
  .post-body-text p {
    margin: 0 0 8px 0;
  }
  .post-body-text p:last-child {
    margin-bottom: 0;
  }

  .read-more-toggle {
    background: none;
    border: none;
    color: #7c3aed;
    font-size: 13px;
    font-weight: 700;
    font-family: 'Inter', sans-serif;
    padding: 4px 0 0 0;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    gap: 4px;
  }
  .read-more-toggle:hover {
    text-decoration: underline;
  }

  /* Ambient Framed Media Container */
  .post-media-frame {
    margin-top: 14px;
    border-radius: 16px;
    overflow: hidden;
    border: 1px solid #e2e8f0;
    background: #f8fafc;
    position: relative;
    max-height: 360px;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: zoom-in;
  }
  .post-media-img {
    width: 100%;
    max-height: 360px;
    object-fit: contain;
    background: #f8fafc;
    display: block;
    transition: transform 0.3s ease;
  }
  .post-media-frame:hover .post-media-img {
    transform: scale(1.015);
  }

  .feed-card-footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
    border-top: 1px solid #f1f5f9;
    padding-top: 14px;
    margin-top: 16px;
    gap: 10px;
    flex-wrap: wrap;
  }

  .feed-action-btn {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    background: #f8fafc;
    border: 1px solid #e2e8f0;
    border-radius: 10px;
    padding: 7px 14px;
    color: #475569;
    font-size: 13px;
    font-weight: 600;
    font-family: 'Inter', sans-serif;
    cursor: pointer;
    transition: all 0.2s ease;
  }
  .feed-action-btn:hover {
    background: #f5f3ff;
    border-color: #ddd6fe;
    color: #5b21b6;
  }

  /* Desktop Table for My Posts */
  .my-posts-table-wrap {
    background: #ffffff;
    border-radius: 20px;
    border: 1px solid #e2e8f0;
    overflow: hidden;
    box-shadow: 0 4px 24px -4px rgba(15, 23, 42, 0.04);
  }

  .community-table {
    width: 100%;
    border-collapse: collapse;
    text-align: left;
  }
  .community-table th {
    padding: 15px 20px;
    background: #f8fafc;
    border-bottom: 1px solid #e2e8f0;
    font-size: 11.5px;
    font-weight: 700;
    color: #64748b;
    text-transform: uppercase;
    letter-spacing: 0.06em;
  }
  .community-table td {
    padding: 18px 20px;
    border-bottom: 1px solid #f1f5f9;
    vertical-align: middle;
  }
  .community-table tr:last-child td {
    border-bottom: none;
  }
  .community-table tr:hover td {
    background: #faf5ff;
  }

  .tbl-btn-applicants {
    padding: 7px 12px;
    background: #f3e8ff;
    color: #6b21a8;
    border: 1px solid #ddd6fe;
    border-radius: 9px;
    font-weight: 600;
    font-size: 12.5px;
    font-family: 'Inter', sans-serif;
    cursor: pointer;
    white-space: nowrap;
  }
  .tbl-btn-edit {
    padding: 7px 12px;
    background: #ffffff;
    color: #4c1d95;
    border: 1px solid #cbd5e1;
    border-radius: 9px;
    font-weight: 600;
    font-size: 12.5px;
    font-family: 'Inter', sans-serif;
    cursor: pointer;
  }
  .tbl-btn-delete {
    padding: 7px 12px;
    background: #fef2f2;
    color: #dc2626;
    border: 1px solid #fecaca;
    border-radius: 9px;
    font-weight: 600;
    font-size: 12.5px;
    font-family: 'Inter', sans-serif;
    cursor: pointer;
  }

  /* Mobile Card List for My Posts */
  .my-posts-mobile-list {
    display: none;
    flex-direction: column;
    gap: 14px;
  }

  .my-post-mobile-card {
    background: #ffffff;
    border-radius: 18px;
    padding: 18px;
    border: 1px solid #e2e8f0;
    box-shadow: 0 4px 16px rgba(15, 23, 42, 0.04);
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  .empty-state-box {
    text-align: center;
    padding: 60px 20px;
    color: #64748b;
    background: #ffffff;
    border-radius: 20px;
    border: 1.5px dashed #cbd5e1;
  }

  .page-nav-btn {
    width: 38px;
    height: 38px;
    border-radius: 10px;
    border: 1px solid #e2e8f0;
    background: #ffffff;
    color: #475569;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  /* Post Image Upload Box in Modal */
  .post-img-upload-box {
    border: 1.5px dashed #cbd5e1;
    border-radius: 14px;
    padding: 14px 16px;
    background: #f8fafc;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 10px;
    transition: all 0.2s ease;
  }
  .post-img-upload-box:hover {
    border-color: #7c3aed;
    background: #f5f3ff;
  }

  /* Modals */
  .modal-backdrop-custom {
    position: fixed;
    inset: 0;
    background: rgba(15, 23, 42, 0.72);
    backdrop-filter: blur(6px);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 2000;
    padding: 16px;
  }

  .modal-content-custom {
    background: #ffffff;
    border-radius: 22px;
    width: 100%;
    overflow: hidden;
    box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.35);
    animation: modalPop 0.25s cubic-bezier(0.16, 1, 0.3, 1);
  }
  @keyframes modalPop { from { opacity: 0; transform: scale(0.96); } to { opacity: 1; transform: scale(1); } }

  .modal-header-bar {
    padding: 16px 22px;
    border-bottom: 1px solid #e2e8f0;
    display: flex;
    justify-content: space-between;
    align-items: center;
    background: #f8fafc;
    flex-shrink: 0;
  }

  .modal-footer-bar {
    padding: 14px 22px;
    border-top: 1px solid #e2e8f0;
    display: flex;
    justify-content: flex-end;
    gap: 10px;
    background: #f8fafc;
    flex-shrink: 0;
  }
  .post-quill-wrap .ql-container { min-height: 130px; }
  .post-quill-wrap .ql-editor { min-height: 120px; }

  .modal-close-btn {
    background: #f1f5f9;
    border: none;
    width: 34px;
    height: 34px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    color: #475569;
    transition: background 0.2s;
  }
  .modal-close-btn:hover {
    background: #e2e8f0;
    color: #0f172a;
  }

  .modal-list-row {
    display: flex;
    gap: 12px;
    margin-bottom: 14px;
    align-items: center;
    padding: 10px 12px;
    background: #f8fafc;
    border-radius: 12px;
    border: 1px solid #f1f5f9;
  }

  .comment-bubble-box {
    background: #f8fafc;
    padding: 10px 14px;
    border-radius: 4px 14px 14px 14px;
    border: 1px solid #f1f5f9;
    flex: 1;
  }

  /* ================= DARK THEME REFINEMENTS FOR COMMUNITY ================= */
  [data-user-theme="dark"] .community-page {
    background: #090d16 !important;
    color: #f8fafc !important;
  }

  [data-user-theme="dark"] .community-banner {
    border: 1px solid #1e293b;
    box-shadow: 0 14px 32px -6px rgba(0, 0, 0, 0.55);
  }

  [data-user-theme="dark"] .create-post-cta {
    background: linear-gradient(135deg, #7c3aed, #6d28d9);
    color: #ffffff;
    border: 1px solid rgba(196, 181, 253, 0.3);
    box-shadow: 0 6px 18px rgba(124, 58, 237, 0.35);
  }
  [data-user-theme="dark"] .create-post-cta:hover {
    background: linear-gradient(135deg, #8b5cf6, #7c3aed);
  }

  [data-user-theme="dark"] .view-tabs-group,
  [data-user-theme="dark"] .date-filter-box,
  [data-user-theme="dark"] .quick-composer-card,
  [data-user-theme="dark"] .feed-post-card,
  [data-user-theme="dark"] .sidebar-widget,
  [data-user-theme="dark"] .my-posts-table-wrap,
  [data-user-theme="dark"] .my-post-mobile-card,
  [data-user-theme="dark"] .empty-state-box {
    background: #0f172a !important;
    border-color: #1e293b !important;
    box-shadow: 0 6px 20px rgba(0, 0, 0, 0.35) !important;
  }

  [data-user-theme="dark"] .sidebar-cta-widget {
    background: linear-gradient(180deg, #0f172a 0%, #161830 100%) !important;
  }

  [data-user-theme="dark"] .view-tab-btn.inactive {
    color: #94a3b8 !important;
  }
  [data-user-theme="dark"] .view-tab-btn.inactive:hover {
    background: #1e293b !important;
    color: #f8fafc !important;
  }
  [data-user-theme="dark"] .tab-count-pill.inactive {
    background: #1e293b !important;
    color: #cbd5e1 !important;
  }

  [data-user-theme="dark"] .composer-placeholder-pill {
    background: #162032 !important;
    border-color: #263349 !important;
    color: #94a3b8 !important;
  }

  [data-user-theme="dark"] .composer-photo-chip {
    background: rgba(139, 92, 246, 0.16) !important;
    color: #c4b5fd !important;
    border-color: rgba(139, 92, 246, 0.28) !important;
  }

  [data-user-theme="dark"] .topic-filter-btn {
    color: #cbd5e1 !important;
  }
  [data-user-theme="dark"] .topic-filter-btn:hover {
    background: #162032 !important;
    color: #ffffff !important;
  }
  [data-user-theme="dark"] .topic-filter-btn.active {
    background: rgba(139, 92, 246, 0.18) !important;
    color: #c4b5fd !important;
    border-color: rgba(139, 92, 246, 0.32) !important;
  }
  [data-user-theme="dark"] .topic-count-pill {
    background: #1e293b !important;
    color: #94a3b8 !important;
  }
  [data-user-theme="dark"] .topic-filter-btn.active .topic-count-pill {
    background: rgba(139, 92, 246, 0.28) !important;
    color: #ffffff !important;
  }

  [data-user-theme="dark"] .mobile-chip-btn {
    background: #0f172a !important;
    border-color: #1e293b !important;
    color: #cbd5e1 !important;
  }
  [data-user-theme="dark"] .mobile-chip-btn.active {
    background: linear-gradient(135deg, #4c1d95, #7c3aed) !important;
    color: #ffffff !important;
    border-color: transparent !important;
  }

  /* Translucent Post Type Badges in Dark Mode */
  [data-user-theme="dark"] .post-type-badge.general {
    background: rgba(139, 92, 246, 0.18) !important;
    color: #c4b5fd !important;
    border-color: rgba(139, 92, 246, 0.3) !important;
  }
  [data-user-theme="dark"] .post-type-badge.requirement {
    background: rgba(251, 146, 60, 0.16) !important;
    color: #fdba74 !important;
    border-color: rgba(251, 146, 60, 0.3) !important;
  }
  [data-user-theme="dark"] .post-type-badge.opportunity {
    background: rgba(52, 211, 153, 0.16) !important;
    color: #6ee7b7 !important;
    border-color: rgba(52, 211, 153, 0.3) !important;
  }

  [data-user-theme="dark"] .post-media-frame,
  [data-user-theme="dark"] .post-media-img {
    background: #0b1120 !important;
    border-color: #1e293b !important;
  }

  [data-user-theme="dark"] .feed-card-footer {
    border-top-color: #1e293b !important;
  }

  [data-user-theme="dark"] .feed-action-btn,
  [data-user-theme="dark"] .page-nav-btn {
    background: #162032 !important;
    border-color: #263349 !important;
    color: #cbd5e1 !important;
  }
  [data-user-theme="dark"] .feed-action-btn:hover {
    background: rgba(139, 92, 246, 0.18) !important;
    border-color: rgba(139, 92, 246, 0.32) !important;
    color: #c4b5fd !important;
  }

  [data-user-theme="dark"] .read-more-toggle {
    color: #a78bfa !important;
  }

  [data-user-theme="dark"] .tbl-btn-applicants {
    background: rgba(139, 92, 246, 0.18) !important;
    color: #c4b5fd !important;
    border-color: rgba(139, 92, 246, 0.3) !important;
  }
  [data-user-theme="dark"] .tbl-btn-edit {
    background: #162032 !important;
    color: #e2e8f0 !important;
    border-color: #334155 !important;
  }
  [data-user-theme="dark"] .tbl-btn-delete {
    background: rgba(239, 68, 68, 0.15) !important;
    color: #fca5a5 !important;
    border-color: rgba(239, 68, 68, 0.3) !important;
  }

  /* Dark Mode Modals & Quill Editor */
  [data-user-theme="dark"] .modal-content-custom {
    background: #0f172a !important;
    border: 1px solid #1e293b !important;
    color: #f8fafc !important;
  }
  [data-user-theme="dark"] .modal-header-bar,
  [data-user-theme="dark"] .modal-footer-bar {
    background: #162032 !important;
    border-color: #1e293b !important;
  }
  [data-user-theme="dark"] .modal-close-btn {
    background: #1e293b !important;
    color: #cbd5e1 !important;
  }
  [data-user-theme="dark"] .modal-list-row,
  [data-user-theme="dark"] .comment-bubble-box,
  [data-user-theme="dark"] .post-img-upload-box {
    background: #162032 !important;
    border-color: #263349 !important;
  }
  [data-user-theme="dark"] .ql-toolbar.ql-snow {
    background: #162032 !important;
    border-color: #334155 !important;
  }
  [data-user-theme="dark"] .ql-container.ql-snow {
    background: #0b1120 !important;
    border-color: #334155 !important;
    color: #f8fafc !important;
  }
  [data-user-theme="dark"] .ql-snow .ql-stroke {
    stroke: #cbd5e1 !important;
  }
  [data-user-theme="dark"] .ql-snow .ql-fill {
    fill: #cbd5e1 !important;
  }
  [data-user-theme="dark"] .ql-snow .ql-picker {
    color: #cbd5e1 !important;
  }
  [data-user-theme="dark"] .ql-editor.ql-blank::before {
    color: #64748b !important;
  }

  /* ================= RESPONSIVE BREAKPOINTS ================= */
  @media (max-width: 992px) {
    .feed-desktop-layout {
      grid-template-columns: 1fr;
    }
    .feed-sidebar-column {
      display: none;
    }
    .mobile-type-chips {
      display: flex;
    }
  }

  @media (max-width: 768px) {
    .community-page { padding: 14px 10px 44px 10px; }
    .community-banner { flex-direction: column; align-items: flex-start; padding: 20px 18px; gap: 14px; border-radius: 18px; margin-bottom: 16px; }
    .community-banner h1 { font-size: 21px !important; }
    .community-banner p { font-size: 13.5px !important; }
    .create-post-cta { width: 100%; }
    .community-toolbar { flex-direction: column; align-items: stretch; gap: 10px; margin-bottom: 16px; }
    .view-tabs-group { width: 100%; display: flex; box-sizing: border-box; }
    .view-tab-btn { flex: 1; justify-content: center; }
    .date-filter-box { width: 100%; justify-content: space-between; box-sizing: border-box; }
    .quick-composer-card { padding: 12px 14px; border-radius: 16px; }
    .my-posts-table-wrap { display: none; }
    .my-posts-mobile-list { display: flex; }
    
    /* Distinct Mobile Social Feed Card Styling */
    .feed-post-card {
      border-radius: 16px;
      padding: 16px;
      box-shadow: 0 2px 12px rgba(15, 23, 42, 0.04);
    }
    .post-media-frame {
      margin-left: -16px;
      margin-right: -16px;
      border-radius: 0;
      border-left: none;
      border-right: none;
      max-height: 280px;
    }
    .post-media-img {
      max-height: 280px;
    }
    .feed-action-btn {
      padding: 6px 11px;
      font-size: 12.5px;
    }
    .modal-backdrop-custom { padding: 12px !important; align-items: center !important; justify-content: center !important; }
    .post-drawer-modal { height: auto !important; max-height: 88dvh !important; border-radius: 18px !important; margin: auto !important; }
    .modal-header-bar { padding: 14px 16px; }
    .modal-footer-bar { padding: 12px 16px; }
  }
`;

const UserCommunity = () => {
  const [posts, setPosts] = useState([]);
  const [newPostText, setNewPostText] = useState("");
  const [postType, setPostType] = useState("General");
  const [postImage, setPostImage] = useState(null);
  const [postImagePreview, setPostImagePreview] = useState(null);
  const [isPublishing, setIsPublishing] = useState(false);
  const postImageInputRef = useRef(null);

  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);

  const [viewMode, setViewMode] = useState("all-posts"); 
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [expandedPosts, setExpandedPosts] = useState({});
  const [lightboxImg, setLightboxImg] = useState(null);

  const [filterDate, setFilterDate] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const postsPerPage = 6;

  const [isPostModalOpen, setIsPostModalOpen] = useState(false);
  const [editingPost, setEditingPost] = useState(null); 
  const [showOptionsFor, setShowOptionsFor] = useState(null); 

  const [isCommentModalOpen, setIsCommentModalOpen] = useState(false);
  const [selectedPost, setSelectedPost] = useState(null);
  const [comments, setComments] = useState([]);
  const [newCommentText, setNewCommentText] = useState("");

  const [isApplicantModalOpen, setIsApplicantModalOpen] = useState(false);
  const [applicants, setApplicants] = useState([]);

  const getSafeImageUrl = (url) => {
    if (!url) return null;
    if (url.startsWith("http") || url.startsWith("blob:") || url.startsWith("data:image")) return url;
    return `${API_BASE_URL}${url.startsWith("/") ? "" : "/"}${url}`;
  };

  const fetchData = async () => {
    try {
      const token = localStorage.getItem("token");
      const userRes = await axios.get(`${API_BASE_URL}/api/user/profile`, { headers: { Authorization: `Bearer ${token}` } });
      setUserData(userRes.data);

      const postsRes = await axios.get(`${API_BASE_URL}/api/user/posts`, { headers: { Authorization: `Bearer ${token}` } });
      setPosts(postsRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handlePostImageSelect = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setPostImage(file);
      setPostImagePreview(URL.createObjectURL(file));
    }
    e.target.value = "";
  };

  const clearPostImage = () => {
    if (postImagePreview && postImagePreview.startsWith("blob:")) {
      URL.revokeObjectURL(postImagePreview);
    }
    setPostImage(null);
    setPostImagePreview(null);
  };

  const handleOpenCreateModal = (defaultType = "General") => {
    setEditingPost(null);
    setNewPostText("");
    setPostType(defaultType);
    clearPostImage();
    setIsPostModalOpen(true);
  };

  const handleSavePost = async () => {
    const plainText = stripHtml(newPostText).trim();
    if (!plainText && !postImage) return;

    setIsPublishing(true);
    try {
      const token = localStorage.getItem("token");
      if (editingPost) {
        const formData = new FormData();
        formData.append("content", newPostText);
        if (postImage) formData.append("image", postImage);

        await axios.put(`${API_BASE_URL}/api/user/posts/${editingPost.id}`, formData, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setEditingPost(null);
      } else {
        const formData = new FormData();
        formData.append("content", newPostText);
        formData.append("postType", postType);
        formData.append("tags", postType);
        if (postImage) formData.append("image", postImage);

        await axios.post(`${API_BASE_URL}/api/user/posts`, formData, {
          headers: { Authorization: `Bearer ${token}` }
        });
      }
      setNewPostText("");
      setPostType("General");
      clearPostImage();
      setIsPostModalOpen(false);
      fetchData();
    } catch (error) {
      console.error("Error saving post", error);
      alert("Failed to save post. Please try again.");
    } finally {
      setIsPublishing(false);
    }
  };

  const handleDelete = async (postId) => {
    if (!window.confirm("Are you sure you want to delete this post?")) return;
    try {
      const token = localStorage.getItem("token");
      await axios.delete(`${API_BASE_URL}/api/user/posts/${postId}`, { headers: { Authorization: `Bearer ${token}` } });
      fetchData();
    } catch (err) { console.error(err); }
  };

  const handleEditClick = (post) => {
    setEditingPost(post);
    setNewPostText(post.content);
    setPostType(post.postType || "General");
    setPostImage(null);
    setPostImagePreview(post.imageUrl ? getSafeImageUrl(post.imageUrl) : null);
    setIsPostModalOpen(true);
    setShowOptionsFor(null);
  };

  const handleLike = async (postId) => {
    try {
      const token = localStorage.getItem("token");
      await axios.put(`${API_BASE_URL}/api/user/posts/${postId}/like`, {}, { headers: { Authorization: `Bearer ${token}` } });
      fetchData();
    } catch (err) { console.error(err); }
  };

  const handleApply = async (postId) => {
    try {
      const token = localStorage.getItem("token");
      await axios.post(`${API_BASE_URL}/api/user/posts/${postId}/apply`, {}, { headers: { Authorization: `Bearer ${token}` } });
      alert("Applied successfully!");
      fetchData();
    } catch (err) {
      alert(err.response?.data?.message || "Error applying");
    }
  };

  const openApplicantsModal = async (post) => {
    setSelectedPost(post);
    setIsApplicantModalOpen(true);
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get(`${API_BASE_URL}/api/user/posts/${post.id}/applicants`, { headers: { Authorization: `Bearer ${token}` } });
      setApplicants(res.data);
    } catch (err) { console.error(err); }
  };

  const openCommentModal = async (post) => {
    setSelectedPost(post);
    setIsCommentModalOpen(true);
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get(`${API_BASE_URL}/api/user/posts/${post.id}/comments`, { headers: { Authorization: `Bearer ${token}` } });
      setComments(res.data);
    } catch (err) { console.error(err); }
  };

  const handleAddComment = async () => {
    if (!newCommentText.trim()) return;
    try {
      const token = localStorage.getItem("token");
      await axios.post(`${API_BASE_URL}/api/user/posts/${selectedPost.id}/comments`, { content: newCommentText }, { headers: { Authorization: `Bearer ${token}` } });
      setNewCommentText("");
      openCommentModal(selectedPost);
      fetchData();
    } catch (err) { console.error(err); }
  };

  // Filter Posts
  const myPostsCount = posts.filter(post => post.authorId === userData?.id).length;
  let displayPosts = viewMode === "my-posts" ? posts.filter(post => post.authorId === userData?.id) : posts;

  if (viewMode === "all-posts" && selectedCategory !== "All") {
    displayPosts = displayPosts.filter(post => (post.postType || "General") === selectedCategory);
  }

  if (filterDate) {
    displayPosts = displayPosts.filter(post => {
      const postDate = new Date(post.createdAt).toISOString().split('T')[0];
      return postDate === filterDate;
    });
  }

  const indexOfLastPost = currentPage * postsPerPage;
  const indexOfFirstPost = indexOfLastPost - postsPerPage;
  const currentPosts = displayPosts.slice(indexOfFirstPost, indexOfLastPost);
  const totalPages = Math.ceil(displayPosts.length / postsPerPage);

  const stripHtml = (html) => {
    const tmp = document.createElement("DIV");
    tmp.innerHTML = html || "";
    return tmp.textContent || tmp.innerText || "";
  };

  const getBadgeClass = (type) => {
    if (type === "Requirement") return "post-type-badge requirement";
    if (type === "Opportunity") return "post-type-badge opportunity";
    return "post-type-badge general";
  };

  const toggleExpandPost = (postId) => {
    setExpandedPosts(prev => ({ ...prev, [postId]: !prev[postId] }));
  };

  if (loading) return <div style={{ padding: "60px", textAlign: "center", fontFamily: "'Inter', sans-serif", color: "#64748b" }}>Loading...</div>;

  const loggedInName = userData?.business?.fullName || userData?.fullName || userData?.username || "Founder";
  const categoryOptions = [
    { key: "All", label: "All Feed", icon: Globe },
    { key: "General", label: "Updates", icon: Sparkles },
    { key: "Requirement", label: "Requirements", icon: Briefcase },
    { key: "Opportunity", label: "Opportunities", icon: Rocket },
  ];

  return (
    <>
      <style>{styles}</style>
      <div className="community-page">
        <div className="community-container">
          
          {/* Hero Banner */}
          <div className="community-banner fade-in-up">
            <div style={{ zIndex: 2 }}>
              <div style={{ display: "flex", alignItems: "center", gap: "14px", marginBottom: "10px" }}>
                <div style={{ background: "rgba(255,255,255,0.14)", padding: "12px", borderRadius: "14px", backdropFilter: "blur(10px)", border: "1px solid rgba(255,255,255,0.18)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <Users size={26} color="#c4b5fd" />
                </div>
                <div>
                  <div style={{ display: "inline-flex", alignItems: "center", gap: "5px", fontSize: "11.5px", fontWeight: "700", color: "#c4b5fd", textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: "2px" }}>
                    <Sparkles size={12} /> Founder Discussions
                  </div>
                  <h1 style={{ fontSize: "28px", fontWeight: "800", margin: 0, letterSpacing: "-0.02em", color: "#ffffff" }}>Community</h1>
                </div>
              </div>
              <p style={{ color: "#cbd5e1", fontSize: "14.5px", margin: 0, maxWidth: "520px", lineHeight: "1.6" }}>
                Manage your posts, share business requirements, and explore opportunities across the founder network.
              </p>
            </div>

            <button 
              onClick={() => handleOpenCreateModal("General")}
              className="create-post-cta"
            >
              <Plus size={18} /> Create Post
            </button>
          </div>

          {/* Toolbar: View Switcher + Date Filter */}
          <div className="community-toolbar fade-in-up delay-1">
            <div className="view-tabs-group">
              <button 
                onClick={() => { setViewMode("all-posts"); setCurrentPage(1); }} 
                className={`view-tab-btn ${viewMode === "all-posts" ? "active" : "inactive"}`}
              >
                <LayoutGrid size={16} /> 
                <span>All Posts</span>
                <span className={`tab-count-pill ${viewMode === "all-posts" ? "active" : "inactive"}`}>
                  {posts.length}
                </span>
              </button>
              <button 
                onClick={() => { setViewMode("my-posts"); setCurrentPage(1); }} 
                className={`view-tab-btn ${viewMode === "my-posts" ? "active" : "inactive"}`}
              >
                <LayoutList size={16} /> 
                <span>My Posts</span>
                <span className={`tab-count-pill ${viewMode === "my-posts" ? "active" : "inactive"}`}>
                  {myPostsCount}
                </span>
              </button>
            </div>

            <div className="date-filter-box">
              <span style={{ fontSize: "13.5px", fontWeight: "600", color: "#64748b", display: "inline-flex", alignItems: "center", gap: "6px" }}>
                <Filter size={15} color="#8b5cf6" /> Filter by Date:
              </span>
              <input 
                type="date" 
                value={filterDate}
                onChange={(e) => { setFilterDate(e.target.value); setCurrentPage(1); }}
                className="date-input-modern"
              />
              {filterDate && (
                <button onClick={() => setFilterDate("")} style={{ background: "rgba(239, 68, 68, 0.16)", border: "none", color: "#ef4444", padding: "5px 10px", borderRadius: "8px", fontSize: "12px", fontWeight: "700", fontFamily: "'Inter', sans-serif", cursor: "pointer" }}>
                  Clear
                </button>
              )}
            </div>
          </div>

          {/* VIEW MODE: MY POSTS */}
          {viewMode === "my-posts" ? (
            <div className="fade-in-up delay-2">
              {/* Desktop Table View */}
              <div className="my-posts-table-wrap">
                <table className="community-table">
                  <thead>
                    <tr>
                      <th style={{ width: "140px" }}>Post Type</th>
                      <th>Content</th>
                      <th style={{ width: "140px" }}>Date</th>
                      <th style={{ width: "130px" }}>Stats</th>
                      <th style={{ textAlign: "right", width: "240px" }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {currentPosts.length > 0 ? currentPosts.map(post => (
                      <tr key={post.id}>
                        <td>
                          <span className={getBadgeClass(post.postType)}>
                            {post.postType || "General"}
                          </span>
                        </td>
                        <td>
                          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                            {post.imageUrl && (
                              <img 
                                src={getSafeImageUrl(post.imageUrl)} 
                                alt="Post" 
                                onError={(e) => { e.target.style.display = "none"; }}
                                style={{ width: "44px", height: "44px", borderRadius: "10px", objectFit: "cover", border: "1px solid rgba(148, 163, 184, 0.25)", flexShrink: 0 }} 
                              />
                            )}
                            <p style={{ margin: 0, fontSize: "14px", lineHeight: "1.55", maxWidth: "380px", overflow: "hidden", textOverflow: "ellipsis", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical" }}>
                              {stripHtml(post.content) || "Image Post"}
                            </p>
                          </div>
                        </td>
                        <td style={{ fontSize: "13px", color: "#94a3b8", fontWeight: "500", whiteSpace: "nowrap" }}>
                          {new Date(post.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                        </td>
                        <td>
                          <div style={{ display: "flex", gap: "8px", fontSize: "13px", fontWeight: "600" }}>
                            <button onClick={() => handleLike(post.id)} className="feed-action-btn" style={{ padding: "5px 9px", fontSize: "12.5px" }}>
                              <ThumbsUp size={13} color="#8b5cf6" /> {post.likes}
                            </button>
                            <button onClick={() => openCommentModal(post)} className="feed-action-btn" style={{ padding: "5px 9px", fontSize: "12.5px" }}>
                              <MessageCircle size={13} color="#38bdf8" /> {post.comments}
                            </button>
                          </div>
                        </td>
                        <td style={{ textAlign: "right" }}>
                          <div style={{ display: "flex", justifyContent: "flex-end", gap: "8px" }}>
                            {post.postType === "Requirement" && (
                              <button onClick={() => openApplicantsModal(post)} className="tbl-btn-applicants">
                                Applicants
                              </button>
                            )}
                            <button onClick={() => handleEditClick(post)} className="tbl-btn-edit">
                              Edit
                            </button>
                            <button onClick={() => handleDelete(post.id)} className="tbl-btn-delete">
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    )) : (
                      <tr>
                        <td colSpan="5" style={{ padding: "60px 20px", textAlign: "center" }}>
                          <div style={{ width: "54px", height: "54px", borderRadius: "16px", background: "rgba(139, 92, 246, 0.16)", color: "#8b5cf6", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 12px auto" }}>
                            <FileText size={26} />
                          </div>
                          <h3 style={{ margin: "0 0 4px 0", fontSize: "16px", fontWeight: "700" }}>No posts found</h3>
                          <p style={{ margin: 0, fontSize: "13.5px", color: "#94a3b8" }}>Create your first post to share updates or requirements with the community.</p>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              {/* Mobile Card View for My Posts */}
              <div className="my-posts-mobile-list">
                {currentPosts.length > 0 ? currentPosts.map(post => (
                  <div key={post.id} className="my-post-mobile-card">
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <span className={getBadgeClass(post.postType)}>
                        {post.postType || "General"}
                      </span>
                      <span style={{ fontSize: "12px", color: "#94a3b8", fontWeight: "500" }}>
                        {new Date(post.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                      </span>
                    </div>

                    {post.imageUrl && (
                      <img 
                        src={getSafeImageUrl(post.imageUrl)} 
                        alt="Post" 
                        onError={(e) => { e.target.style.display = "none"; }}
                        style={{ width: "100%", maxHeight: "180px", objectFit: "cover", borderRadius: "12px", border: "1px solid rgba(148, 163, 184, 0.25)" }} 
                      />
                    )}

                    <p style={{ margin: 0, fontSize: "14px", lineHeight: "1.55", display: "-webkit-box", WebkitLineClamp: 3, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
                      {stripHtml(post.content)}
                    </p>

                    <div className="feed-card-footer" style={{ paddingTop: "10px", marginTop: "4px" }}>
                      <div style={{ display: "flex", gap: "8px" }}>
                        <button onClick={() => handleLike(post.id)} className="feed-action-btn" style={{ padding: "5px 10px", fontSize: "12px" }}>
                          <ThumbsUp size={13} color="#8b5cf6" /> {post.likes}
                        </button>
                        <button onClick={() => openCommentModal(post)} className="feed-action-btn" style={{ padding: "5px 10px", fontSize: "12px" }}>
                          <MessageCircle size={13} color="#38bdf8" /> {post.comments}
                        </button>
                      </div>

                      <div style={{ display: "flex", gap: "6px" }}>
                        {post.postType === "Requirement" && (
                          <button onClick={() => openApplicantsModal(post)} className="tbl-btn-applicants" style={{ padding: "6px 10px", fontSize: "12px" }}>
                            Applicants
                          </button>
                        )}
                        <button onClick={() => handleEditClick(post)} className="tbl-btn-edit" style={{ padding: "6px 10px", fontSize: "12px" }}>
                          Edit
                        </button>
                        <button onClick={() => handleDelete(post.id)} className="tbl-btn-delete" style={{ padding: "6px 10px", fontSize: "12px" }}>
                          Delete
                        </button>
                      </div>
                    </div>
                  </div>
                )) : (
                  <div className="empty-state-box">
                    No posts found.
                  </div>
                )}
              </div>
            </div>
          ) : (
            /* VIEW: ALL POSTS (2-Column Editorial Feed on Desktop + Clean Stream on Mobile) */
            <div className="feed-desktop-layout fade-in-up delay-2">
              
              {/* Left Main Feed Column */}
              <div className="feed-main-column">
                
                {/* Mobile Category Filter Chips */}
                <div className="mobile-type-chips">
                  {categoryOptions.map(cat => (
                    <button
                      key={cat.key}
                      onClick={() => { setSelectedCategory(cat.key); setCurrentPage(1); }}
                      className={`mobile-chip-btn ${selectedCategory === cat.key ? "active" : ""}`}
                    >
                      <cat.icon size={13} /> {cat.label}
                    </button>
                  ))}
                </div>

                {/* Quick Composer Trigger */}
                <div className="quick-composer-card" onClick={() => handleOpenCreateModal("General")}>
                  <div style={{ width: "42px", height: "42px", borderRadius: "50%", background: "linear-gradient(135deg, #4c1d95, #7c3aed)", color: "#ffffff", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: "800", fontSize: "16px", flexShrink: 0 }}>
                    {loggedInName.charAt(0).toUpperCase()}
                  </div>
                  <div className="composer-placeholder-pill">
                    Share an update, requirement, or opportunity...
                  </div>
                  <div className="composer-photo-chip">
                    <ImageIcon size={15} /> Photo
                  </div>
                </div>

                {/* Feed Posts List */}
                {currentPosts.length > 0 ? currentPosts.map(post => {
                  const authorName = post.author?.business?.fullName || post.author?.fullName || post.author?.username || "Member";
                  const authorRole = post.author?.business?.designation
                    ? `${post.author.business.designation}${post.author?.business?.businessName ? ` at ${post.author.business.businessName}` : ""}`
                    : (post.author?.business?.businessName || "GenFounders Member");
                  const plainText = stripHtml(post.content);
                  const isLongText = plainText.length > 220;
                  const isExpanded = !!expandedPosts[post.id];

                  return (
                    <article key={post.id} className="feed-post-card">
                      {/* Author Header */}
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "14px", gap: "12px" }}>
                        <div style={{ display: "flex", gap: "12px", alignItems: "center", minWidth: 0 }}>
                          {post.author?.profileImage ? (
                            <img 
                              src={getSafeImageUrl(post.author.profileImage)} 
                              alt={authorName} 
                              onError={(e) => { e.target.style.display = "none"; }}
                              style={{ width: "44px", height: "44px", borderRadius: "50%", objectFit: "cover", flexShrink: 0, border: "2px solid rgba(148, 163, 184, 0.2)" }} 
                            />
                          ) : (
                            <div style={{ width: "44px", height: "44px", borderRadius: "50%", background: "linear-gradient(135deg, #4c1d95, #7c3aed)", color: "#ffffff", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: "800", fontSize: "16px", flexShrink: 0 }}>
                              {authorName.charAt(0).toUpperCase()}
                            </div>
                          )}
                          <div style={{ minWidth: 0 }}>
                            <h4 style={{ margin: 0, fontSize: "15px", fontWeight: "700", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                              {authorName}
                            </h4>
                            <p style={{ margin: "2px 0 0 0", fontSize: "12px", color: "#94a3b8", fontWeight: "500", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                              {authorRole} • {new Date(post.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                            </p>
                          </div>
                        </div>

                        <span className={getBadgeClass(post.postType)}>
                          {post.postType || "General"}
                        </span>
                      </div>

                      {/* Post Text with Clean Clamp + Read More */}
                      <div>
                        <div 
                          className={`post-body-text ${isLongText && !isExpanded ? "clamped" : ""}`}
                          dangerouslySetInnerHTML={{ __html: post.content }} 
                        />
                        {isLongText && (
                          <button type="button" onClick={() => toggleExpandPost(post.id)} className="read-more-toggle">
                            {isExpanded ? "Show less" : "Read more"}
                          </button>
                        )}
                      </div>

                      {/* Clean Framed Image */}
                      {post.imageUrl && (
                        <div className="post-media-frame" onClick={() => setLightboxImg(getSafeImageUrl(post.imageUrl))}>
                          <img 
                            src={getSafeImageUrl(post.imageUrl)} 
                            alt="Post attachment" 
                            className="post-media-img"
                            onError={(e) => { e.target.parentElement.style.display = "none"; }}
                          />
                        </div>
                      )}

                      {/* Footer Actions */}
                      <div className="feed-card-footer">
                        <div style={{ display: "flex", gap: "10px" }}>
                          <button onClick={() => handleLike(post.id)} className="feed-action-btn">
                            <ThumbsUp size={15} color="#8b5cf6" /> <span>{post.likes} Like{post.likes === 1 ? "" : "s"}</span>
                          </button>
                          <button onClick={() => openCommentModal(post)} className="feed-action-btn">
                            <MessageCircle size={15} color="#38bdf8" /> <span>{post.comments} Comment{post.comments === 1 ? "" : "s"}</span>
                          </button>
                        </div>

                        {post.postType === "Requirement" && post.authorId !== userData?.id && (
                          <button onClick={() => handleApply(post.id)} style={{ fontSize: "13px", padding: "8px 16px", background: "linear-gradient(135deg, #4c1d95, #7c3aed)", color: "#ffffff", border: "none", borderRadius: "10px", fontWeight: "600", fontFamily: "'Inter', sans-serif", cursor: "pointer", boxShadow: "0 4px 12px rgba(124, 58, 237, 0.3)" }}>
                            Apply Now
                          </button>
                        )}
                      </div>
                    </article>
                  );
                }) : (
                  <div className="empty-state-box">
                    No posts found for this filter.
                  </div>
                )}
              </div>

              {/* Right Sticky Sidebar (Desktop Only) */}
              <aside className="feed-sidebar-column">
                {/* Category Filter Widget */}
                <div className="sidebar-widget">
                  <h4 style={{ margin: "0 0 12px 0", fontSize: "12.5px", fontWeight: "700", color: "#94a3b8", textTransform: "uppercase", letterSpacing: "0.05em" }}>
                    Browse by Topic
                  </h4>
                  <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                    {categoryOptions.map(cat => {
                      const count = cat.key === "All"
                        ? posts.length
                        : posts.filter(p => (p.postType || "General") === cat.key).length;
                      const isActive = selectedCategory === cat.key;
                      return (
                        <button
                          key={cat.key}
                          onClick={() => { setSelectedCategory(cat.key); setCurrentPage(1); }}
                          className={`topic-filter-btn ${isActive ? "active" : ""}`}
                        >
                          <span style={{ display: "inline-flex", alignItems: "center", gap: "9px" }}>
                            <cat.icon size={16} color={isActive ? "#8b5cf6" : "#94a3b8"} />
                            {cat.label}
                          </span>
                          <span className="topic-count-pill">
                            {count}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Quick Post Shortcuts */}
                <div className="sidebar-widget sidebar-cta-widget">
                  <h4 style={{ margin: "0 0 6px 0", fontSize: "15px", fontWeight: "800" }}>Need Partners or Talent?</h4>
                  <p style={{ margin: "0 0 14px 0", fontSize: "13px", color: "#94a3b8", lineHeight: "1.5" }}>
                    Post a business requirement or collaboration opportunity directly to verified founders.
                  </p>
                  <button
                    onClick={() => handleOpenCreateModal("Requirement")}
                    style={{ width: "100%", padding: "10px 14px", background: "linear-gradient(135deg, #4c1d95, #7c3aed)", color: "#ffffff", border: "none", borderRadius: "12px", fontSize: "13px", fontWeight: "600", fontFamily: "'Inter', sans-serif", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: "6px", boxShadow: "0 4px 12px rgba(124, 58, 237, 0.3)" }}
                  >
                    <Briefcase size={15} /> Post Requirement
                  </button>
                </div>
              </aside>

            </div>
          )}

          {/* Pagination */}
          {displayPosts.length > 0 && (
            <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: "14px", marginTop: "28px" }}>
              <button disabled={currentPage === 1} onClick={() => setCurrentPage(currentPage - 1)} className="page-nav-btn" style={{ cursor: currentPage === 1 ? "not-allowed" : "pointer", opacity: currentPage === 1 ? 0.45 : 1 }}>
                <ChevronLeft size={18} />
              </button>
              <span style={{ fontSize: "13.5px", fontWeight: "600", color: "#94a3b8" }}>Page {currentPage} of {totalPages}</span>
              <button disabled={currentPage === totalPages} onClick={() => setCurrentPage(currentPage + 1)} className="page-nav-btn" style={{ cursor: currentPage === totalPages ? "not-allowed" : "pointer", opacity: currentPage === totalPages ? 0.45 : 1 }}>
                <ChevronRight size={18} />
              </button>
            </div>
          )}
        </div>

        {/* FULL-SCREEN IMAGE LIGHTBOX */}
        {lightboxImg && (
          <div className="modal-backdrop-custom" onClick={() => setLightboxImg(null)} style={{ background: "rgba(9, 13, 22, 0.9)", zIndex: 1200 }}>
            <button onClick={() => setLightboxImg(null)} style={{ position: "absolute", top: "20px", right: "20px", width: "40px", height: "40px", borderRadius: "50%", background: "rgba(255,255,255,0.16)", border: "1px solid rgba(255,255,255,0.25)", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}>
              <X size={20} />
            </button>
            <img src={lightboxImg} alt="Full preview" onClick={(e) => e.stopPropagation()} style={{ maxWidth: "92vw", maxHeight: "86vh", borderRadius: "14px", objectFit: "contain", boxShadow: "0 20px 50px rgba(0,0,0,0.6)" }} />
          </div>
        )}

        {/* CREATE / EDIT POST MODAL WITH IMAGE UPLOAD */}
        {isPostModalOpen && (
          <div className="modal-backdrop-custom" onClick={() => setIsPostModalOpen(false)}>
            <div className="modal-content-custom post-drawer-modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: "600px", height: "auto", maxHeight: "90dvh", display: "flex", flexDirection: "column" }}>
              <div className="modal-header-bar">
                <h3 style={{ margin: 0, fontSize: "17px", fontWeight: "800" }}>{editingPost ? "Edit Post" : "Create New Post"}</h3>
                <button onClick={() => setIsPostModalOpen(false)} className="modal-close-btn"><X size={18} /></button>
              </div>
              
              <div style={{ padding: "18px 20px", flex: 1, minHeight: 0, overflowY: "auto", overscrollBehavior: "contain", touchAction: "pan-y", WebkitOverflowScrolling: "touch", display: "flex", flexDirection: "column", gap: "16px" }}>
                {/* Post Type Selector */}
                <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", alignItems: "center" }}>
                  <span style={{ fontSize: "12.5px", fontWeight: "700", color: "#94a3b8" }}>Post Type:</span>
                  {["General", "Requirement", "Opportunity"].map(type => (
                    <button key={type} type="button" onClick={() => setPostType(type)} style={{ background: postType === type ? "linear-gradient(135deg, #4c1d95, #7c3aed)" : "rgba(148, 163, 184, 0.16)", color: postType === type ? "#ffffff" : "inherit", border: "none", padding: "6px 14px", borderRadius: "20px", fontSize: "12px", fontWeight: "600", fontFamily: "'Inter', sans-serif", cursor: "pointer" }}>
                      {type}
                    </button>
                  ))}
                </div>

                {/* Rich Text Editor */}
                <div className="post-quill-wrap" style={{ display: "flex", flexDirection: "column" }}>
                  <ReactQuill theme="snow" value={newPostText} onChange={setNewPostText} placeholder="Share an update, insight, or requirement..." />
                </div>

                {/* Image Upload & Preview Section */}
                <div>
                  <input 
                    type="file" 
                    ref={postImageInputRef} 
                    onChange={handlePostImageSelect} 
                    style={{ display: "none" }} 
                    accept="image/*" 
                  />

                  {postImagePreview ? (
                    <div style={{ position: "relative", borderRadius: "14px", overflow: "hidden", border: "1px solid rgba(148, 163, 184, 0.3)" }}>
                      <img 
                        src={postImagePreview} 
                        alt="Post preview" 
                        style={{ width: "100%", maxHeight: "200px", objectFit: "contain", background: "rgba(15, 23, 42, 0.4)", display: "block" }} 
                      />
                      <button
                        type="button"
                        onClick={clearPostImage}
                        title="Remove image"
                        style={{ position: "absolute", top: "10px", right: "10px", width: "30px", height: "30px", borderRadius: "50%", background: "rgba(15, 23, 42, 0.85)", color: "#ffffff", border: "none", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}
                      >
                        <X size={16} />
                      </button>
                      <div className="modal-footer-bar" style={{ padding: "8px 12px", justifyContent: "space-between", alignItems: "center" }}>
                        <span style={{ fontSize: "12px", fontWeight: "600", color: "#8b5cf6", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                          {postImage ? `✓ ${postImage.name}` : "Current post image"}
                        </span>
                        <button
                          type="button"
                          onClick={() => postImageInputRef.current.click()}
                          className="tbl-btn-applicants"
                          style={{ padding: "4px 10px", fontSize: "11.5px" }}
                        >
                          Change
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="post-img-upload-box" onClick={() => postImageInputRef.current.click()}>
                      <div style={{ width: "38px", height: "38px", borderRadius: "10px", background: "rgba(139, 92, 246, 0.16)", color: "#8b5cf6", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                        <ImageIcon size={20} />
                      </div>
                      <div style={{ textAlign: "left" }}>
                        <p style={{ margin: 0, fontSize: "13.5px", fontWeight: "700" }}>Add Photo to Post (Optional)</p>
                        <p style={{ margin: "2px 0 0 0", fontSize: "12px", color: "#94a3b8" }}>Supports PNG, JPG, WEBP</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <div className="modal-footer-bar">
                <button onClick={() => setIsPostModalOpen(false)} className="tbl-btn-edit" style={{ padding: "10px 18px", fontSize: "13.5px", borderRadius: "11px" }}>
                  Cancel
                </button>
                <button onClick={handleSavePost} disabled={isPublishing} style={{ padding: "10px 22px", fontSize: "13.5px", fontWeight: "600", fontFamily: "'Inter', sans-serif", background: "linear-gradient(135deg, #4c1d95, #7c3aed)", color: "#ffffff", border: "none", borderRadius: "11px", cursor: isPublishing ? "not-allowed" : "pointer", opacity: isPublishing ? 0.7 : 1, boxShadow: "0 4px 12px rgba(124, 58, 237, 0.3)" }}>
                  {isPublishing ? "Publishing..." : (editingPost ? "Update Post" : "Publish Post")}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* APPLICANTS MODAL */}
        {isApplicantModalOpen && selectedPost && (
          <div className="modal-backdrop-custom" onClick={() => setIsApplicantModalOpen(false)}>
            <div className="modal-content-custom" onClick={(e) => e.stopPropagation()} style={{ maxWidth: "420px" }}>
              <div className="modal-header-bar">
                <h3 style={{ margin: 0, fontSize: "17px", fontWeight: "800" }}>Applicants ({applicants.length})</h3>
                <button onClick={() => setIsApplicantModalOpen(false)} className="modal-close-btn"><X size={18} /></button>
              </div>
              <div style={{ maxHeight: "340px", overflowY: "auto", padding: "20px 22px" }}>
                {applicants.length > 0 ? applicants.map(app => (
                  <div key={app.id} className="modal-list-row">
                    <div style={{ width: "38px", height: "38px", borderRadius: "50%", background: "linear-gradient(135deg, #4c1d95, #7c3aed)", color: "#ffffff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "15px", fontWeight: "800", flexShrink: 0 }}>
                      {(app.user?.business?.fullName || app.user?.username || "U").charAt(0).toUpperCase()}
                    </div>
                    <div style={{ minWidth: 0 }}>
                      <p style={{ margin: 0, fontSize: "14px", fontWeight: "700" }}>{app.user?.business?.fullName || app.user?.username}</p>
                      <p style={{ margin: "2px 0 0 0", fontSize: "12px", color: "#94a3b8" }}>{app.user?.business?.businessName || "GenFounders"} • {app.user?.business?.city || "India"}</p>
                    </div>
                  </div>
                )) : <p style={{ textAlign: "center", color: "#94a3b8", fontSize: "13.5px", padding: "20px 0" }}>No applicants yet.</p>}
              </div>
            </div>
          </div>
        )}

        {/* COMMENT MODAL */}
        {isCommentModalOpen && selectedPost && (
          <div className="modal-backdrop-custom" onClick={() => setIsCommentModalOpen(false)}>
            <div className="modal-content-custom" onClick={(e) => e.stopPropagation()} style={{ maxWidth: "460px" }}>
              <div className="modal-header-bar">
                <h3 style={{ margin: 0, fontSize: "17px", fontWeight: "800" }}>Comments ({selectedPost.comments})</h3>
                <button onClick={() => setIsCommentModalOpen(false)} className="modal-close-btn"><X size={18} /></button>
              </div>
              <div style={{ maxHeight: "320px", overflowY: "auto", padding: "20px 22px" }}>
                {comments.length > 0 ? comments.map(c => (
                  <div key={c.id} style={{ display: "flex", gap: "10px", marginBottom: "14px" }}>
                    <div style={{ width: "36px", height: "36px", borderRadius: "50%", background: "linear-gradient(135deg, #4c1d95, #7c3aed)", color: "#ffffff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "14px", fontWeight: "800", flexShrink: 0 }}>
                      {(c.author?.business?.fullName || c.author?.username || "U").charAt(0).toUpperCase()}
                    </div>
                    <div className="comment-bubble-box">
                      <p style={{ margin: 0, fontSize: "13px", fontWeight: "700" }}>{c.author?.business?.fullName || c.author?.username}</p>
                      <p style={{ margin: "3px 0 0 0", fontSize: "13.5px", lineHeight: "1.45" }}>{c.content}</p>
                    </div>
                  </div>
                )) : <p style={{ textAlign: "center", color: "#94a3b8", fontSize: "13.5px", padding: "20px 0" }}>No comments yet.</p>}
              </div>
              <div className="modal-footer-bar" style={{ padding: "12px 18px", gap: "8px" }}>
                <input type="text" placeholder="Write a comment..." value={newCommentText} onChange={(e) => setNewCommentText(e.target.value)} style={{ flex: 1, border: "1.5px solid #cbd5e1", borderRadius: "20px", padding: "9px 14px", outline: "none", fontSize: "13.5px", fontFamily: "'Inter', sans-serif", background: "#f8fafc" }} />
                <button onClick={handleAddComment} style={{ width: "38px", height: "38px", background: "linear-gradient(135deg, #4c1d95, #7c3aed)", color: "#ffffff", border: "none", borderRadius: "50%", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                  <Send size={16} />
                </button>
              </div>
            </div>
          </div>
        )}

      </div>
    </>
  );
};

export default UserCommunity;