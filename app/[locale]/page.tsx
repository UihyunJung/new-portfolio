import { setRequestLocale } from 'next-intl/server';
import HeroSection from '@components/@organisms/HeroSection';
import AboutSection from '@components/@organisms/AboutSection';
import SkillsSection from '@components/@organisms/SkillsSection';
import ExperienceSection from '@components/@organisms/ExperienceSection';
import ProjectsSection from '@components/@organisms/ProjectsSection';
import ContactSection from '@components/@organisms/ContactSection';
import { getResume } from '@lib/resume';
import { getLatestPosts } from '@lib/writing';

export default async function Home({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  // 레이아웃과 페이지는 따로 렌더될 수 있어 둘 다 불러야 정적으로 남는다.
  setRequestLocale(locale);
  const resume = getResume(locale);
  const posts = await getLatestPosts();

  return (
    <>
      <HeroSection resume={resume} />
      <AboutSection />
      <SkillsSection />
      <ExperienceSection />
      <ProjectsSection />
      <ContactSection resume={resume} posts={posts} />
    </>
  );
}
