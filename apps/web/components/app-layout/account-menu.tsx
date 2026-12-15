import { withAuth } from '@workos-inc/authkit-nextjs'
import { LogOutIcon, ShieldCheckIcon } from 'lucide-react'
import Link from 'next/link'

import { signOutAdmin } from '@/app/admin/actions'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

import { PostHogIdentity, PostHogSignOutForm } from './posthog-identity'

const OUTSIDE_PROXY_MESSAGE = "isn't covered by the AuthKit middleware"

/**
 * Requests the proxy skips (`/robots.txt`, `/sitemap.xml`, unknown `/api/` and
 * `/_next/` paths) still render the root layout when they 404, and `withAuth`
 * throws there because the proxy never set its session header.
 */
async function readAuth() {
  try {
    return await withAuth()
  } catch (error) {
    if (error instanceof Error && error.message.includes(OUTSIDE_PROXY_MESSAGE)) {
      return undefined
    }

    throw error
  }
}

export async function AccountMenu() {
  const auth = await readAuth()

  // No session to read, so leave the menu and the analytics identity as they are.
  if (auth === undefined) {
    return null
  }

  const { user } = auth

  if (user === null) {
    return <PostHogIdentity user={null} />
  }

  const name = [user.firstName, user.lastName].filter(Boolean).join(' ')

  const initials =
    [user.firstName?.[0], user.lastName?.[0]].filter(Boolean).join('').toUpperCase() ||
    user.email.slice(0, 1).toUpperCase()

  return (
    <>
      <PostHogIdentity user={{ email: user.email, id: user.id, name }} />
      <DropdownMenu>
        <DropdownMenuTrigger
          render={<Button variant="ghost" size="icon-lg" className="rounded-full" />}
          aria-label={`Account menu for ${user.email}`}
        >
          <Avatar size="sm">
            <AvatarImage src={user.profilePictureUrl ?? undefined} alt="" />
            <AvatarFallback>{initials}</AvatarFallback>
          </Avatar>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-64">
          <DropdownMenuGroup>
            <DropdownMenuLabel>
              {name && <div className="truncate font-medium text-foreground">{name}</div>}
              <div className="truncate">{user.email}</div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem render={<Link href="/admin" />}>
              <ShieldCheckIcon />
              Admin
            </DropdownMenuItem>
            <PostHogSignOutForm action={signOutAdmin}>
              <DropdownMenuItem
                nativeButton
                render={<button type="submit" aria-label="Sign out" />}
                className="w-full"
              >
                <LogOutIcon />
                Sign out
              </DropdownMenuItem>
            </PostHogSignOutForm>
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  )
}
