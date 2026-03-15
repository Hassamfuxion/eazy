
import { redirect } from 'next/navigation';
import { getUserSession } from '@/lib/session';
import { UserEntryForm } from './UserEntryForm';
import { UserPanelHeader } from './UserPanelHeader';
import { getUserByUsername } from '@/lib/user-data';


export default async function UserPanelPage() {
    const session = await getUserSession();

    if (!session?.username) {
        redirect('/user-login');
    }

    // Now, validate the user from the session against the actual user data
    const user = await getUserByUsername(session.username);
    if (!user) {
        // Invalid user in session cookie, clear it and redirect to login
        // This can happen if the user was deleted but their cookie still exists
        redirect('/user-login');
    }

    return (
        <div>
            <UserPanelHeader username={session.username} />
            <div className="container mx-auto max-w-2xl py-8">
                <UserEntryForm username={session.username} />
            </div>
        </div>
    );
}
