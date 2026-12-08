import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import API_BASE from '../../api';
import PostCard from '../home/PostCard';
import { getCachedData, STORAGE_KEYS } from '../../cache';

const pickTop = (list) => [...list]
    .filter((b) => b && b._id && !b.isDraft)
    .sort((a, b) => (b.views || 0) - (a.views || 0))
    .slice(0, 3);

// Yeni gelen okura en çok okunan üç yazı.
const StartHere = () => {
    const [blogs, setBlogs] = useState(() => {
        const cached = getCachedData(STORAGE_KEYS.BLOGS, []);
        return Array.isArray(cached) ? pickTop(cached) : [];
    });

    useEffect(() => {
        let alive = true;
        axios.get(`${API_BASE}/api/blogs?page=1&limit=100&excerpt=1`, { timeout: 45000 })
            .then((res) => {
                const list = Array.isArray(res.data) ? res.data : (res.data?.blogs || []);
                if (alive && list.length) setBlogs(pickTop(list));
            })
            .catch(() => {});
        return () => { alive = false; };
    }, []);

    if (blogs.length === 0) return null;

    return (
        <section className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 py-12 md:py-20">
            <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3 mb-8">
                <div className="space-y-3">
                    <span className="font-mono text-[10px] font-bold text-[#A34828] uppercase tracking-[0.25em] block">
                        İLK KEZ Mİ GELDİN?
                    </span>
                    <h2 className="font-serif text-2xl sm:text-4xl text-[#1A1918] font-normal">
                        Buradan başla
                    </h2>
                </div>
                <Link to="/" className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#1A1918] hover:text-[#A34828] transition-colors">
                    Tüm yazılar →
                </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {blogs.map((blog, i) => (
                    <PostCard key={blog._id} blog={blog} index={i} />
                ))}
            </div>
        </section>
    );
};

export default StartHere;
