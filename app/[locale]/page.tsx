import { setRequestLocale } from 'next-intl/server';
import HeroSection from '@components/@organisms/HeroSection';
import AboutSection from '@components/@organisms/AboutSection';
import SkillsSection from '@components/@organisms/SkillsSection';
import ExperienceSection from '@components/@organisms/ExperienceSection';
import ProjectsSection from '@components/@organisms/ProjectsSection';
import ContactSection from '@components/@organisms/ContactSection';
import { getResumeHref } from '@lib/resume';

export default async function Home({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  // 레이아웃과 페이지는 따로 렌더될 수 있어 둘 다 불러야 정적으로 남는다.
  setRequestLocale(locale);
  const resumeHref = getResumeHref(locale);

  return (
    <>
      <HeroSection resumeHref={resumeHref} />
      <AboutSection />
      <SkillsSection />
      <ExperienceSection />
      <ProjectsSection />
      <ContactSection resumeHref={resumeHref} />
    </>
  );
}
