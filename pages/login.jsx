import React, { FormEvent } from 'react'
import { useRouter } from 'next/router'
import { useSession, signIn, signOut } from 'next-auth/react'
import { Card, Button, Divider} from '@tremor/react';
import Layout from '@/components/layout'

//SSO SVG Icons
const GoogleIcon = (props) => (  <svg fill="currentColor" viewBox="0 0 24 24" {...props}><path d="M3.06364 7.50914C4.70909 4.24092 8.09084 2 12 2C14.6954 2 16.959 2.99095 18.6909 4.60455L15.8227 7.47274C14.7864 6.48185 13.4681 5.97727 12 5.97727C9.39542 5.97727 7.19084 7.73637 6.40455 10.1C6.2045 10.7 6.09086 11.3409 6.09086 12C6.09086 12.6591 6.2045 13.3 6.40455 13.9C7.19084 16.2636 9.39542 18.0227 12 18.0227C13.3454 18.0227 14.4909 17.6682 15.3864 17.0682C16.4454 16.3591 17.15 15.3 17.3818 14.05H12V10.1818H21.4181C21.5364 10.8363 21.6 11.5182 21.6 12.2273C21.6 15.2727 20.5091 17.8363 18.6181 19.5773C16.9636 21.1046 14.7 22 12 22C8.09084 22 4.70909 19.7591 3.06364 16.4909C2.38638 15.1409 2 13.6136 2 12C2 10.3864 2.38638 8.85911 3.06364 7.50914Z" />  </svg>);
const GitHubIcon = (props) => ( <svg fill="currentColor" viewBox="0 0 24 24" {...props}><path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/></svg>);
const MicrosoftIcon = (props) => ( <svg fill="currentColor" viewBox="0 0 16 16" {...props}><path d="M7.462 0H0v7.19h7.462zM16 0H8.538v7.19H16zM7.462 8.211H0V16h7.462zm8.538 0H8.538V16H16z"/></svg>);

export default function Login() {
  const {data, status} = useSession();


  if (status === 'loading') return (<h1> loading... please wait</h1>);
  if (status === 'authenticated') {
    console.log(data)
    console.log()
    return (
      <div className="flex min-h-full flex-1 flex-col justify-center px-4 py-10 lg:px-6">  
        <div className="sm:mx-auto sm:w-full sm:max-w-sm">
          <Card>
            <h3 className="text-center"> Welcome, {data.user.email}</h3>
            <Divider />
            <div className="flex p-4 justify-center text-center">
              <Button onClick={signOut}>Sign Out</Button>
            </div>
          </Card>
        </div>
      </div>
    );
  } else {
    return(      
    <div className="flex min-h-full flex-1 flex-col justify-center px-4 py-10 lg:px-6">        
      <div className="sm:mx-auto sm:w-full sm:max-w-sm">
        <h3 className="text-center"> You are not signed in.</h3>
        <Divider />
        <div className="grid p-8 gap-2">
          <a                       
            className="inline-flex w-full items-center justify-center space-x-2 rounded-tremor-default border border-tremor-border bg-tremor-background py-2 text-tremor-content-strong shadow-tremor-input hover:bg-tremor-background-subtle dark:border-dark-tremor-border dark:bg-dark-tremor-background dark:text-dark-tremor-content-strong dark:shadow-dark-tremor-input dark:hover:bg-dark-tremor-background-subtle"
          >            
            <GoogleIcon className="h-5 w-5" aria-hidden={true} />
            <span className="text-tremor-default font-medium">
            <button onClick={() => signIn('google')}>Sign in with Google</button>
            </span>  
          </a>
          <a
            className="inline-flex w-full items-center justify-center space-x-2 rounded-tremor-default border border-tremor-border bg-tremor-background py-2 text-tremor-content-strong shadow-tremor-input hover:bg-tremor-background-subtle dark:border-dark-tremor-border dark:bg-dark-tremor-background dark:text-dark-tremor-content-strong dark:shadow-dark-tremor-input dark:hover:bg-dark-tremor-background-subtle"
          >
            <GitHubIcon className="h-5 w-5" aria-hidden={true} />
            <span className="text-tremor-default font-medium">
            <button onClick={() => signIn('github')}>Sign in with GitHub</button>
            </span>     
          </a>
          <a
            className="inline-flex w-full items-center justify-center space-x-2 rounded-tremor-default border border-tremor-border bg-tremor-background py-2 text-tremor-content-strong shadow-tremor-input hover:bg-tremor-background-subtle dark:border-dark-tremor-border dark:bg-dark-tremor-background dark:text-dark-tremor-content-strong dark:shadow-dark-tremor-input dark:hover:bg-dark-tremor-background-subtle"
          >
            <MicrosoftIcon className="h-5 w-5" aria-hidden={true} />
            <span className="text-tremor-default font-medium">
            <button onClick={() => signIn('azure-ad')}>Sign in with Microsoft</button>
            </span>     
          </a>
        </div>
        <p className="mt-4 text-tremor-label text-tremor-content dark:text-dark-tremor-content">
          By signing in, you agree to our{' '} 
          <a href="https://adatafy.com/terms-of-service/" className="underline underline-offset-4">
            terms of service
          </a>{' '}            
          and{' '}            
          <a href="https://adatafy.com/privacy-policy/" className="underline underline-offset-4">privacy policy</a>.
        </p>
        {/* <Button onClick={() => signIn()}>Sign in</Button> */}
    </div>
  </div>);
  }
}