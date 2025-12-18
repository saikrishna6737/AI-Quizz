'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import {
    Home,
    PlusSquare,
    User,
    LogOut,
    Settings,
    Search,
    Heart
} from 'lucide-react'

export default function DashboardLayout({ children }) {
    const pathname = usePathname()
    const router = useRouter()
    const supabase = createClient()

    const handleSignOut = async () => {
        await supabase.auth.signOut()
        router.push('/login')
    }

    const navItems = [
        { name: 'Home', href: '/dashboard', icon: Home },
        { name: 'Create', href: '/dashboard/create', icon: PlusSquare },
        { name: 'Profile', href: '/dashboard/settings', icon: User },
    ]

    return (
        <div className="min-h-screen bg-background text-foreground pb-16 lg:pb-0 font-sans">
            <div className="flex h-screen overflow-hidden">
                {/* Desktop Sidebar (Instagram Web Style) */}
                <aside className="hidden lg:flex flex-col w-[244px] border-r border-border bg-surface px-6 py-8 fixed h-full z-50">
                    <div className="mb-10 px-2">
                        <h1 className="text-2xl font-heading font-bold italic tracking-tighter">
                            QuizGenie
                        </h1>
                    </div>

                    <nav className="flex-1 space-y-2">
                        {navItems.map((item) => {
                            const Icon = item.icon
                            const isActive = pathname === item.href
                            return (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    className={`
                                      flex items-center gap-4 px-3 py-3 rounded-full transition-all group
                                      ${isActive ? 'font-bold' : 'hover:scale-105'}
                                    `}
                                >
                                    <Icon size={28} strokeWidth={isActive ? 3 : 2} className={isActive ? 'text-foreground' : 'text-foreground'} />
                                    <span className="text-md">{item.name}</span>
                                </Link>
                            )
                        })}
                        <button className="flex items-center gap-4 px-3 py-3 rounded-full transition-all hover:scale-105 text-foreground">
                            <Search size={28} strokeWidth={2} />
                            <span className="text-md">Search</span>
                        </button>
                        <button className="flex items-center gap-4 px-3 py-3 rounded-full transition-all hover:scale-105 text-foreground">
                            <Heart size={28} strokeWidth={2} />
                            <span className="text-md">Notifications</span>
                        </button>
                    </nav>

                    <div className="pt-4 border-t border-border">
                        <button
                            onClick={handleSignOut}
                            className="flex items-center gap-4 px-3 py-3 rounded-full transition-all hover:scale-105 text-muted-foreground hover:text-destructive"
                        >
                            <LogOut size={24} />
                            <span className="text-md">Log out</span>
                        </button>
                    </div>
                </aside>

                {/* Main Content Area */}
                <main className="flex-1 lg:ml-[244px] overflow-y-auto bg-background w-full">
                    <div className="max-w-[470px] mx-auto pt-8 pb-20 px-0 md:px-4 min-h-screen">
                        {children}
                    </div>
                </main>

                {/* Mobile Bottom Navigation (Instagram App Style) */}
                <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-surface border-t border-border px-6 py-3 flex justify-between items-center z-50 safe-area-bottom">
                    {navItems.map((item) => {
                        const Icon = item.icon
                        const isActive = pathname === item.href
                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                className="p-2 transition-transform active:scale-90"
                            >
                                <Icon
                                    size={28}
                                    strokeWidth={isActive ? 2.5 : 2}
                                    className={isActive ? 'text-primary' : 'text-muted-foreground'}
                                    fill={isActive && item.name !== 'Create' ? 'currentColor' : 'none'}
                                />
                            </Link>
                        )
                    })}
                </div>
            </div>
        </div>
    )
}
