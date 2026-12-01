import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import CourseSourceCredit from '../components/course/CourseSourceCredit';
import type { CourseSourceCredit as CourseSourceCreditData } from '../content/course-types';

const credit: CourseSourceCreditData = {
  name: 'KYLeonis',
  handle: '@KYLeonis',
  avatarUrl: 'https://avatars.githubusercontent.com/u/79181578?v=4',
  profileUrl: 'https://github.com/KYLeonis',
  projectName: 'HFUT_Probability_Web',
  projectUrl: 'https://github.com/KYLeonis/HFUT_Probability_Web',
};

describe('CourseSourceCredit', () => {
  it('shows the original author avatar and links to the profile and source project', () => {
    render(<CourseSourceCredit credit={credit} />);

    const avatar = screen.getByRole('img', { name: 'KYLeonis 的 GitHub 头像' });
    expect(avatar.getAttribute('src')).toBe(credit.avatarUrl);

    const profileLink = screen.getByRole('link', { name: /KYLeonis/ });
    expect(profileLink.getAttribute('href')).toBe(credit.profileUrl);

    const projectLink = screen.getByRole('link', { name: /HFUT_Probability_Web/ });
    expect(projectLink.getAttribute('href')).toBe(credit.projectUrl);
  });
});
