import Image from "next/image";
import React from "react";
import {Navbar, NavbarBrand, NavbarContent, NavbarItem, Link, Button, DropdownItem, DropdownTrigger, Dropdown, DropdownMenu, Avatar} from "@nextui-org/react";
import { useSession } from 'next-auth/react';
//shouldHideOnScroll

function LoginCheck() {
  const { data: session, status } = useSession()
  if (status === "authenticated") {
    return (<Link href="login" className="no-underline hover:underline">Hi, {session.user.name}</Link>);
    // return (
    //     <Avatar
    //       isBordered
    //       as="button"
    //       className="transition-transform"
    //       color="secondary"
    //       name={session.user.name}
    //       size="sm"
    //       src={session.user.image}
    //     />);
  } else {
    return (<Link href="login" className="no-underline hover:underline">Login</Link>)
  }
}

export default function Layout({ children }) {
  return (<Navbar isBordered>
    <NavbarBrand>
      <Link href="/">
        <Image 
          src="/SGP.svg" 
          width={100} 
          height={100} 
          alt="Strategic Growth Partners Logo"
          className="object-contain h-auto w-30"
          priority={true}
        />
      </Link>
    </NavbarBrand>
    <NavbarContent className="hidden sm:flex gap-4" justify="center">
      <NavbarItem>
        <Link color="foreground" href="/mysolutions" className="no-underline hover:underline">
          My Solutions
        </Link>
      </NavbarItem>
      <NavbarItem>
        <Link href="/casestudies" aria-current="page" className="no-underline hover:underline">
          Case Studies
        </Link>
      </NavbarItem>
      <NavbarItem>
        <Link color="foreground" href="/partnerresources" className="no-underline hover:underline">
          Partner Resources
        </Link>
      </NavbarItem>
    </NavbarContent>

    <NavbarContent justify="end">
      <NavbarItem className="hidden lg:flex">
        <LoginCheck />
      </NavbarItem>
    </NavbarContent>
  </Navbar>);
}