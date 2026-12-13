import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Mail, Trash2, UserPlus } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { PageHeader } from '@/components/product'
import { useToast } from '@/lib/hooks'
import { currentUser, team as seedTeam, type TeamMember } from '@/data/dashboard'
import { initials } from '@/lib/utils'

const TABS = ['General', 'Members', 'Preferences', 'Danger zone'] as const
type Tab = (typeof TABS)[number]

function SectionCard({
  title,
  description,
  children,
  footer,
}: {
  title: string
  description?: string
  children: React.ReactNode
  footer?: React.ReactNode
}) {
  return (
    <Card className="gap-0 overflow-hidden py-0">
      <CardHeader className="border-b py-3.5">
        <CardTitle className="text-sm">{title}</CardTitle>
        {description && <p className="text-muted-foreground mt-0.5 text-[11px]">{description}</p>}
      </CardHeader>
      <CardContent className="py-4">{children}</CardContent>
      {footer && (
        <div className="bg-muted/50 flex flex-wrap items-center justify-between gap-3 border-t px-4 py-2.5">
          {footer}
        </div>
      )}
    </Card>
  )
}

export default function Settings() {
  const [tab, setTab] = useState<Tab>('General')
  const [team, setTeam] = useState<TeamMember[]>(seedTeam)
  const [inviteOpen, setInviteOpen] = useState(false)
  const [inviteEmail, setInviteEmail] = useState('')
  const [inviteRole, setInviteRole] = useState<TeamMember['role']>('Developer')
  const [removeTarget, setRemoveTarget] = useState<TeamMember | null>(null)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [deleteText, setDeleteText] = useState('')
  const [prefs, setPrefs] = useState({ usageAlerts: true, weekly: true, product: false, retention: false })
  const { toast } = useToast()
  const navigate = useNavigate()

  const invite = () => {
    const email = inviteEmail.trim()
    if (!email.includes('@')) {
      toast('Enter a valid email address', 'error')
      return
    }
    setTeam((prev) => [
      ...prev,
      { id: `m_${Date.now()}`, name: email.split('@')[0], email, role: inviteRole, status: 'invited', joined: new Date().toISOString().slice(0, 10) },
    ])
    setInviteEmail('')
    setInviteOpen(false)
    toast(`Invitation sent to ${email}`, 'success')
  }

  return (
    <div className="flex flex-col gap-4">
      <PageHeader title="Settings" description="Workspace profile, team access and notification preferences." />

      <Tabs value={tab} onValueChange={(v) => setTab(v as Tab)}>
        <TabsList className="w-full justify-start overflow-x-auto sm:w-auto">
          {TABS.map((t) => (
            <TabsTrigger key={t} value={t}>
              {t}
            </TabsTrigger>
          ))}
        </TabsList>

        <TabsContent value="General" className="mt-4 flex flex-col gap-3">
          <SectionCard
            title="Workspace"
            description="Shown across the dashboard and on invoices."
            footer={
              <>
                <span className="text-muted-foreground text-[11px]">Changes apply workspace-wide.</span>
                <Button size="sm" onClick={() => toast('Workspace settings saved', 'success')}>
                  Save changes
                </Button>
              </>
            }
          >
            <div className="flex flex-col gap-4">
              <div className="flex flex-wrap items-center gap-3">
                <Avatar className="size-11 rounded-lg">
                  <AvatarFallback className="rounded-lg text-sm">NS</AvatarFallback>
                </Avatar>
                <div className="flex flex-col gap-0.5">
                  <span className="text-xs font-medium">Workspace logo</span>
                  <span className="text-muted-foreground text-[11px]">SVG or PNG, up to 1 MB.</span>
                </div>
                <Button variant="outline" size="sm" className="ml-auto">
                  Upload
                </Button>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="flex flex-col gap-2">
                  <Label htmlFor="ws-name">Workspace name</Label>
                  <Input id="ws-name" defaultValue={currentUser.org} />
                </div>
                <div className="flex flex-col gap-2">
                  <Label htmlFor="ws-slug">Workspace slug</Label>
                  <Input id="ws-slug" defaultValue="northfield-studio" />
                  <span className="text-muted-foreground text-[11px]">Used in API URLs and dashboards.</span>
                </div>
                <div className="flex flex-col gap-2">
                  <Label htmlFor="ws-region">Data region</Label>
                  <Select defaultValue="us-east">
                    <SelectTrigger id="ws-region" className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="us-east">US East (Virginia)</SelectItem>
                      <SelectItem value="us-west">US West (Oregon)</SelectItem>
                      <SelectItem value="eu">EU (Frankfurt)</SelectItem>
                      <SelectItem value="ap">Asia Pacific (Tokyo)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex flex-col gap-2">
                  <Label htmlFor="ws-contact">Billing contact</Label>
                  <Input id="ws-contact" type="email" defaultValue="billing@northfield.io" />
                </div>
              </div>
            </div>
          </SectionCard>

          <SectionCard title="Your profile" description="Personal details for mentions and notifications.">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="flex flex-col gap-2">
                <Label htmlFor="p-name">Full name</Label>
                <Input id="p-name" defaultValue={currentUser.name} />
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="p-email">Email</Label>
                <Input id="p-email" type="email" defaultValue={currentUser.email} />
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="p-lang">Language</Label>
                <Select defaultValue="en">
                  <SelectTrigger id="p-lang" className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="en">English</SelectItem>
                    <SelectItem value="fr">Français</SelectItem>
                    <SelectItem value="ja">日本語</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="p-tz">Timezone</Label>
                <Select defaultValue="America/Los_Angeles">
                  <SelectTrigger id="p-tz" className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="America/Los_Angeles">Pacific Time (UTC−8)</SelectItem>
                    <SelectItem value="America/New_York">Eastern Time (UTC−5)</SelectItem>
                    <SelectItem value="Europe/Paris">Central European (UTC+1)</SelectItem>
                    <SelectItem value="Asia/Tokyo">Japan (UTC+9)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </SectionCard>
        </TabsContent>

        <TabsContent value="Members" className="mt-4">
          <Card className="gap-0 overflow-hidden py-0">
            <CardHeader className="flex-row items-center justify-between border-b py-3.5">
              <div>
                <CardTitle className="text-sm">Members</CardTitle>
                <p className="text-muted-foreground mt-0.5 text-[11px]">{team.length} people in this workspace.</p>
              </div>
              <Button size="sm" onClick={() => setInviteOpen(true)}>
                <UserPlus /> Invite
              </Button>
            </CardHeader>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[620px] text-sm">
                <thead>
                  <tr className="bg-muted/60 text-muted-foreground border-b text-left text-xs">
                    <th className="px-4 py-2.5 font-medium">Member</th>
                    <th className="px-4 py-2.5 font-medium">Role</th>
                    <th className="px-4 py-2.5 font-medium">Status</th>
                    <th className="px-4 py-2.5 font-medium">Joined</th>
                    <th className="px-4 py-2.5 text-right font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {team.map((member) => (
                    <tr key={member.id} className="border-b last:border-b-0">
                      <td className="px-4 py-2.5">
                        <div className="flex items-center gap-2.5">
                          <Avatar className="size-7">
                            <AvatarFallback>{initials(member.name)}</AvatarFallback>
                          </Avatar>
                          <div className="flex flex-col leading-tight">
                            <strong className="text-xs font-medium">{member.name}</strong>
                            <span className="text-muted-foreground text-[11px]">{member.email}</span>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-2.5">
                        <Badge variant={member.role === 'Owner' ? 'default' : member.role === 'Admin' ? 'brand' : 'secondary'} className="h-5 font-normal">
                          {member.role}
                        </Badge>
                      </td>
                      <td className="px-4 py-2.5">
                        <Badge variant={member.status === 'active' ? 'success' : 'warning'} className="h-5 gap-1.5">
                          <span className="size-1.5 rounded-full bg-current" aria-hidden />
                          {member.status}
                        </Badge>
                      </td>
                      <td className="text-muted-foreground px-4 py-2.5 text-xs">{member.joined}</td>
                      <td className="px-4 py-2.5 text-right">
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          aria-label={`Remove ${member.name}`}
                          disabled={member.role === 'Owner'}
                          onClick={() => setRemoveTarget(member)}
                        >
                          <Trash2 />
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="Preferences" className="mt-4 flex flex-col gap-3">
          <SectionCard
            title="Notifications"
            description="Emails sent to your account address."
            footer={
              <>
                <span className="text-muted-foreground text-[11px]">
                  Request storage is off by default for zero-retention compliance.
                </span>
                <Button size="sm" onClick={() => toast('Preferences saved', 'success')}>
                  Save
                </Button>
              </>
            }
          >
            <div className="flex flex-col gap-4">
              {[
                ['pref-usage', 'usageAlerts', 'Usage alerts when a key reaches 80% of its limit'],
                ['pref-weekly', 'weekly', 'Weekly usage digest'],
                ['pref-product', 'product', 'Product updates and new model releases'],
                ['pref-retention', 'retention', 'Store request payloads for 30 days (debugging)'],
              ].map(([id, key, label]) => (
                <div key={id} className="flex items-center gap-2.5">
                  <Switch
                    id={id}
                    checked={prefs[key as keyof typeof prefs]}
                    onCheckedChange={(v) => setPrefs((p) => ({ ...p, [key]: v }))}
                  />
                  <Label htmlFor={id} className="text-muted-foreground text-sm font-normal">
                    {label}
                  </Label>
                </div>
              ))}
            </div>
          </SectionCard>

          <Card className="flex flex-wrap items-center gap-3 p-4">
            <Mail className="text-muted-foreground size-4" aria-hidden />
            <div className="min-w-[200px] flex-1">
              <strong className="text-sm">Email verified</strong>
              <p className="text-muted-foreground text-xs">{currentUser.email}</p>
            </div>
            <Badge variant="success" className="gap-1.5">
              <span className="size-1.5 rounded-full bg-current" aria-hidden /> verified
            </Badge>
          </Card>
        </TabsContent>

        <TabsContent value="Danger zone" className="mt-4">
          <Card className="gap-5 border-destructive/30 p-5">
            <div>
              <h3 className="text-destructive text-sm font-semibold">Danger zone</h3>
              <p className="text-muted-foreground mt-0.5 text-xs">These actions are irreversible. Proceed carefully.</p>
            </div>

            <div className="flex flex-wrap items-center gap-4 border-b pb-4">
              <div className="min-w-[220px] flex-1">
                <strong className="text-sm">Revoke all API keys</strong>
                <p className="text-muted-foreground text-xs">Instantly invalidate every key in this workspace.</p>
              </div>
              <Button variant="destructive" size="sm" onClick={() => toast('All keys revoked')}>
                Revoke all
              </Button>
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <div className="min-w-[220px] flex-1">
                <strong className="text-sm">Delete workspace</strong>
                <p className="text-muted-foreground text-xs">
                  Permanently remove {currentUser.org}, its keys, logs and members.
                </p>
              </div>
              <Button variant="destructive" size="sm" onClick={() => setDeleteOpen(true)}>
                <Trash2 /> Delete workspace
              </Button>
            </div>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Invite */}
      <Dialog open={inviteOpen} onOpenChange={setInviteOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Invite member</DialogTitle>
            <DialogDescription>They will receive an email with a join link.</DialogDescription>
          </DialogHeader>
          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <Label htmlFor="invite-email">Email address</Label>
              <Input
                id="invite-email"
                type="email"
                placeholder="teammate@company.com"
                value={inviteEmail}
                onChange={(e) => setInviteEmail(e.target.value)}
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="invite-role">Role</Label>
              <Select value={inviteRole} onValueChange={(v) => setInviteRole(v as TeamMember['role'])}>
                <SelectTrigger id="invite-role" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Admin">Admin</SelectItem>
                  <SelectItem value="Developer">Developer</SelectItem>
                  <SelectItem value="Billing">Billing</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" size="sm" onClick={() => setInviteOpen(false)}>
              Cancel
            </Button>
            <Button size="sm" onClick={invite}>
              Send invite
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Remove member */}
      <Dialog open={Boolean(removeTarget)} onOpenChange={(open) => !open && setRemoveTarget(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Remove {removeTarget?.name ?? 'member'}?</DialogTitle>
            <DialogDescription>They lose access to this workspace immediately.</DialogDescription>
          </DialogHeader>
          <p className="text-muted-foreground text-sm">
            Their API keys will keep working unless you revoke them in the API keys section.
          </p>
          <DialogFooter>
            <Button variant="outline" size="sm" onClick={() => setRemoveTarget(null)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              size="sm"
              onClick={() => {
                setTeam((prev) => prev.filter((m) => m.id !== removeTarget?.id))
                toast(`${removeTarget?.name} removed`)
                setRemoveTarget(null)
              }}
            >
              Remove
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete workspace */}
      <Dialog
        open={deleteOpen}
        onOpenChange={(open) => {
          setDeleteOpen(open)
          if (!open) setDeleteText('')
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete workspace</DialogTitle>
            <DialogDescription>
              This permanently deletes all data. Type the workspace name to confirm.
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-col gap-2">
            <Label htmlFor="delete-confirm">
              Type <strong>{currentUser.org}</strong>
            </Label>
            <Input id="delete-confirm" value={deleteText} onChange={(e) => setDeleteText(e.target.value)} placeholder={currentUser.org} />
          </div>
          <DialogFooter>
            <Button variant="outline" size="sm" onClick={() => setDeleteOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              size="sm"
              disabled={deleteText !== currentUser.org}
              onClick={() => {
                toast('Workspace deleted')
                navigate('/')
              }}
            >
              Delete forever
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
