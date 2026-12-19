import { useState } from 'react';
import Seo, { SITE_URL } from '../components/Seo';
import Breadcrumbs from '../components/Breadcrumbs';
import Projects from '../components/Projects';
import ProjectModal from '../components/ProjectModal';
import { PROJECTS } from '../data/projects';
import { slugify } from '../utils/slug';

const description =
  'Browse 14 DTCP approved residential projects by SVR IREAL CITY across Chennai — completed layouts and ongoing plot developments with clear documentation.';

export default function ProjectsPage() {
  const [selectedProject, setSelectedProject] = useState(null);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: 'SVR IREAL CITY Projects in Chennai',
    description,
    url: `${SITE_URL}/projects`,
    mainEntity: {
      '@type': 'ItemList',
      itemListElement: PROJECTS.map((project, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: project.title,
        url: `${SITE_URL}/projects/${slugify(project.title)}`,
      })),
    },
  };

  return (
    <>
      <Seo title="DTCP Approved Residential Projects in Chennai" description={description} path="/projects" jsonLd={jsonLd} />
      <div className="pt-28 sm:pt-36 px-4 sm:px-6 md:px-12 max-w-[1400px] mx-auto">
        <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Projects' }]} />
      </div>
      <Projects page onModalOpen={setSelectedProject} />
      {selectedProject && (
        <ProjectModal project={selectedProject} onClose={() => setSelectedProject(null)} />
      )}
    </>
  );
}
