import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import Link from './NavigationLink';
import logo from '../assets/logo-white.png';
import { DISCORD_INVITE, SHOW_HOME_MEMBERS } from '../config';
import { siteNumber } from '../data/siteSections';
import './Header.css';

const navigation = [
    { to: '/#about', label: `[${siteNumber('about')}] ABOUT` },
    { to: '/#ecosystem', label: `[${siteNumber('ecosystem')}] ECOSYSTEM` },
    { to: '/#schedule', label: `[${siteNumber('schedule')}] SCHEDULE` },
    { to: '/#projects', label: `[${siteNumber('projects')}] PROJECTS` },
    { to: '/#history', label: `[${siteNumber('history')}] HISTORY` },
    ...(SHOW_HOME_MEMBERS ? [{ to: '/#members', label: `[${siteNumber('members')}] MEMBERS` }] : []),
    { to: '/#news', label: `[${siteNumber('news')}] NEWS` },
    { to: '/#join', label: `[${siteNumber('join')}] JOIN` },
    { to: '/business', label: `[${siteNumber('business')}] BUSINESS` },
];

const Header = () => {
    const headerRef = useRef(null);
    const { key } = useLocation();
    const [menu, setMenu] = useState({ key, open: false });
    if (menu.key !== key) setMenu({ key, open: false });
    const isOpen = menu.key === key && menu.open;
    const closeMenu = () => setMenu({ key, open: false });

    useLayoutEffect(() => {
        const updateHeight = () => {
            document.documentElement.style.setProperty('--site-header-height', `${headerRef.current.getBoundingClientRect().height}px`);
        };
        updateHeight();
        const observer = new ResizeObserver(updateHeight);
        observer.observe(headerRef.current);
        return () => {
            observer.disconnect();
            document.documentElement.style.removeProperty('--site-header-height');
        };
    }, []);

    useLayoutEffect(() => {
        if (!isOpen) return undefined;

        const previousOverflow = document.body.style.overflow;
        const closeOnEscape = (event) => {
            if (event.key === 'Escape') setMenu({ key, open: false });
        };
        const desktop = window.matchMedia('(min-width: 861px)');
        const closeOnDesktop = (event) => {
            if (event.matches) setMenu({ key, open: false });
        };

        document.body.style.overflow = 'hidden';
        window.addEventListener('keydown', closeOnEscape);
        desktop.addEventListener('change', closeOnDesktop);

        return () => {
            document.body.style.overflow = previousOverflow;
            window.removeEventListener('keydown', closeOnEscape);
            desktop.removeEventListener('change', closeOnDesktop);
        };
    }, [isOpen, key]);

    useEffect(() => {
        if (CSS.supports('animation-timeline: scroll(root block)')) return undefined;

        let frame = 0;
        const update = () => {
            frame = 0;
            const max = document.documentElement.scrollHeight - window.innerHeight;
            document.documentElement.style.setProperty('--scroll-progress', max > 0 ? Math.min(window.scrollY / max, 1) : 1);
        };
        const schedule = () => {
            if (!frame) frame = window.requestAnimationFrame(update);
        };
        update();
        window.addEventListener('scroll', schedule, { passive: true });
        window.addEventListener('resize', schedule);
        const resizeObserver = new ResizeObserver(schedule);
        resizeObserver.observe(document.body);
        return () => {
            window.removeEventListener('scroll', schedule);
            window.removeEventListener('resize', schedule);
            resizeObserver.disconnect();
            window.cancelAnimationFrame(frame);
            document.documentElement.style.removeProperty('--scroll-progress');
        };
    }, []);

    return (
        <>
            <a className="skip-link" href="#main-content">本文へスキップ</a>
            <header className="site-header" ref={headerRef}>
                <span className="site-header__progress" aria-hidden="true" />
                <div className="site-header__inner">
                    <Link to="/#top" className="site-brand" aria-label="DCC トップへ" onClick={closeMenu}>
                        <img src={logo} alt="DCC" className="site-brand__logo" width="883" height="331" />
                        <span className="site-brand__copy">
                            <span>DIGITAL CREATORS COMMUNITY</span>
                            <small>CREATIVE DEVELOPMENT ENVIRONMENT</small>
                        </span>
                    </Link>

                    <nav className="site-header__nav" aria-label="メインナビゲーション">
                        {navigation.map((item) => (
                            <Link key={item.to} to={item.to} className="site-header__link">
                                {item.label}
                            </Link>
                        ))}
                    </nav>

                    <div className="site-header__tools">
                        <a href={DISCORD_INVITE} className="header-join" target="_blank" rel="noreferrer">
                            Discordで参加 <span aria-hidden="true">↗</span>
                        </a>
                    </div>

                    <button
                        type="button"
                        className={`site-menu-toggle${isOpen ? ' is-open' : ''}`}
                        aria-label={isOpen ? 'メニューを閉じる' : 'メニューを開く'}
                        aria-expanded={isOpen}
                        aria-controls="dcc-mobile-menu"
                        onClick={() => setMenu({ key, open: !isOpen })}
                    >
                        <span></span>
                        <span></span>
                    </button>
                </div>
            </header>

            <div id="dcc-mobile-menu" className={`site-mobile-menu${isOpen ? ' is-open' : ''}`}>
                <nav aria-label="モバイルナビゲーション">
                    {navigation.map((item) => (
                        <Link key={item.to} to={item.to} className="site-mobile-menu__link" onClick={closeMenu}>
                            {item.label}
                            <span aria-hidden="true">↘</span>
                        </Link>
                    ))}
                    <a href={DISCORD_INVITE} className="site-mobile-menu__join" target="_blank" rel="noreferrer" onClick={closeMenu}>
                        $ ./join.sh <span aria-hidden="true">↗</span>
                    </a>
                </nav>
            </div>
        </>
    );
};

export default Header;
