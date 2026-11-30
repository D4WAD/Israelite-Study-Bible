import { Redirect } from 'expo-router';

/** Web /study-plan alias: the native Study tab is the full Study Sessions page (check-in, skip, reminders, timezone, eras). */
export default function StudyPlanAlias() {
  return <Redirect href="/study" />;
}
