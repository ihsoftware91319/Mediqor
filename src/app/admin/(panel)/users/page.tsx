import { prisma } from '@/lib/db';
import { requireUser } from '@/lib/auth';
import { formatDateTime } from '@/lib/utils';
import { ActionForm, ConfirmButton } from '@/components/admin/forms';
import { adminSetPassword, createUser, deleteUser } from '../../actions';

export const metadata = { title: 'Users' };

export default async function UsersPage() {
  const me = await requireUser('ADMIN');
  const users = await prisma.user.findMany({ orderBy: { createdAt: 'asc' } });
  return (
    <>
      <div className="a-head"><div><h1>Users</h1><p>People who can sign in to this admin panel. Editors can manage website content, media, leads and applications. Only administrators can change site settings and appearance, delete or export leads and applications, and manage users.</p></div></div>
      <div className="a-grid a-grid-main">
        <div className="a-card">
          <div className="a-table-wrap">
            <table className="a-table">
              <thead><tr><th>Name</th><th>Role</th><th>Last sign-in</th><th /></tr></thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id}>
                    <td className="title-cell">{u.name}{u.id === me.sub && <span className="muted" style={{ fontWeight: 400 }}> (you)</span>}<div className="muted" style={{ fontWeight: 400, fontSize: '0.8rem' }}>{u.email}</div></td>
                    <td><span className={`pill ${u.role === 'ADMIN' ? 'pill-on' : 'pill-reviewing'}`}>{u.role === 'ADMIN' ? 'Administrator' : 'Editor'}</span></td>
                    <td className="muted tabular">{u.lastLoginAt ? formatDateTime(u.lastLoginAt) : 'Never'}</td>
                    <td className="actions">{u.id !== me.sub && <ConfirmButton action={deleteUser.bind(null, u.id)} small label="Remove" confirmText={`Remove ${u.name}'s access?`} />}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        <div>
          <h2 style={{ fontSize: '1rem', marginBottom: 10 }}>Add a user</h2>
          <ActionForm action={createUser} submitLabel="Add user">
            <div className="a-field"><label htmlFor="u-name">Name</label><input id="u-name" name="name" type="text" required /></div>
            <div className="a-field"><label htmlFor="u-email">Email</label><input id="u-email" name="email" type="email" required /></div>
            <div className="a-field"><label htmlFor="u-pass">Temporary password</label><input id="u-pass" name="password" type="password" minLength={10} required autoComplete="new-password" /><div className="help">At least 10 characters. Ask them to change it after signing in.</div></div>
            <div className="a-field"><label htmlFor="u-role">Role</label><select id="u-role" name="role" defaultValue="EDITOR"><option value="EDITOR">Editor</option><option value="ADMIN">Administrator</option></select></div>
          </ActionForm>
          {users.some((u) => u.id !== me.sub) && (
            <>
              <h2 style={{ fontSize: '1rem', margin: '26px 0 10px' }}>Set a new password</h2>
              <ActionForm action={adminSetPassword} submitLabel="Set password">
                <div className="a-field"><label htmlFor="r-user">User</label><select id="r-user" name="userId" required defaultValue=""><option value="" disabled>Choose a user</option>{users.filter((u) => u.id !== me.sub).map((u) => <option key={u.id} value={u.id}>{u.name} ({u.email})</option>)}</select></div>
                <div className="a-field"><label htmlFor="r-pass">New password</label><input id="r-pass" name="password" type="password" minLength={10} required autoComplete="new-password" /><div className="help">For someone who is locked out. They are signed out everywhere and should change it after signing in.</div></div>
                <label className="a-check" style={{ display: 'flex', gap: 8, alignItems: 'center', fontSize: '0.88rem' }}><input type="checkbox" name="resetTwoFactor" />Also turn off their two-factor sign-in (lost phone)</label>
              </ActionForm>
            </>
          )}
        </div>
      </div>
    </>
  );
}
