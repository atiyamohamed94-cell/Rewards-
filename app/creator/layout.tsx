import Shell from '@/components/Shell'
import { guard } from '@/lib/server'
import OnboardingCard from '@/components/OnboardingCard'
export default async function L({ children }: any) { await guard('creator'); return <Shell role="creator"><OnboardingCard />{children}</Shell> }
