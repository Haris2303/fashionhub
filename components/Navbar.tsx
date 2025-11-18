'use client'

import Link from "next/link"
import { useRouter } from "next/navigation"
import { useAuth } from "@/context/AuthContext"
import { supabase } from "@/lib/supabaseClient"

export default function Navbar() {
    // Ambil data dari Authcontext
    const { user, loading } = useAuth()
    const router = useRouter()

    const handleLogout = async () => {
        const { error } = await supabase.auth.signOut()
        if (error) {
            console.error('Error logging out: ', error.message)
        } else {
            router.push('/')
        }
    }

    // style definition
    const navStyle: React.CSSProperties = {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '1rem 2rem',
        background: '#c230f0',
        borderBottom: '1px solid #ddd',
    }

    const linkStyle: React.CSSProperties = {
        margin: '0 10px',
        textDecoration: 'none',
        color: 'blue',
    }

    const buttonStyle: React.CSSProperties = {
        margin: '0 10px',
        padding: '5px 10px',
        cursor: 'pointer',
    }

    const renderAuthContent = () => {
        if (loading) {
            return <p>Loading...</p>
        }

        if (user) {
            return (
                <div>
                    <span style={{ marginRight: '15px' }}>Halo, {user.email}</span>
                    <button onClick={handleLogout} style={buttonStyle}>Logout</button>
                </div>
            )
        }

        return (
            <div>
                <Link href="/login" style={linkStyle}>Login</Link>
                <Link href="/register" style={linkStyle}>Register</Link>
            </div>
        )
    }

    return (
        <nav style={navStyle}>
            <div>
                <Link href="/" style={{ ...linkStyle, fontWeight: 'bold' }}>
                FashionHub
                </Link>
            </div>
            <div>
                {renderAuthContent()}
            </div>
        </nav>
    )
}
