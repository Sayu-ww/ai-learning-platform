import { useParams } from 'react-router';
import { ProjectWorkspace } from '@widgets/projects';

export default function ProjectRoute() {
  const { projectId } = useParams();

  return <ProjectWorkspace projectId={projectId} />;
}
