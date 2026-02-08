'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import { ArrowRight, BookOpen, Brain, Trophy, Users, Sparkles } from 'lucide-react';
import { Button, Card, SubjectCard, ProgressBar } from '@/components/ui';
import { SUBJECTS } from '@/lib/utils';
import { useUserStore } from '@/lib/store';

const features = [
  {
    icon: Brain,
    title: 'IA Explicative',
    description: 'Obtenez des explications étape par étape pour tout problème',
  },
  {
    icon: BookOpen,
    title: 'Cours Complets',
    description: 'Vidéos et notes alignées sur le programme marocain',
  },
  {
    icon: Trophy,
    title: 'Progression Gamifiée',
    description: 'Gagnez des XP, maintenez votre série, débloquez des badges',
  },
  {
    icon: Users,
    title: 'Étude Collaborative',
    description: 'Rejoignez des groupes et apprenez ensemble',
  },
];

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.1 }
  }
};

const item = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0 }
};

export default function Home() {
  const { progress } = useUserStore();

  // Calculate overall progress
  const totalProgress = Object.values(progress.subjectProgress).reduce(
    (acc, sub) => acc + sub.masteryScore, 0
  ) / 4;

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[var(--color-primary)] via-[var(--color-primary-light)] to-[var(--color-primary-dark)] text-white">
        <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-10" />
        <div className="absolute top-20 right-20 w-72 h-72 bg-[var(--color-accent)]/20 rounded-full blur-3xl" />
        <div className="absolute bottom-10 left-10 w-96 h-96 bg-purple-500/20 rounded-full blur-3xl" />

        <div className="relative max-w-7xl mx-auto px-4 py-20 md:py-32">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="max-w-2xl"
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 backdrop-blur-sm mb-6">
              <Sparkles className="w-4 h-4 text-yellow-300" />
              <span className="text-sm font-medium">Nouveau: IA Solveur de Problèmes</span>
            </div>

            <h1 className="text-4xl md:text-6xl font-bold mb-6 leading-tight">
              Réussis ton <span className="text-[var(--color-accent)]">Baccalauréat</span> avec confiance
            </h1>

            <p className="text-lg md:text-xl text-white/80 mb-8">
              La plateforme d&apos;études complète pour les étudiants marocains.
              Mathématiques, Physique, Chimie et SVT — tout en un seul endroit.
            </p>

            <div className="flex flex-wrap gap-4">
              <Link href="/subjects">
                <Button variant="accent" size="lg">
                  Commencer maintenant
                  <ArrowRight className="ml-2 w-5 h-5" />
                </Button>
              </Link>
              <Button variant="secondary" size="lg" className="bg-white/10 border-white/20 text-white hover:bg-white/20">
                Voir la démo
              </Button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Stats Banner */}
      <section className="bg-[var(--color-surface)] border-b border-[var(--color-border)] py-8">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {[
              { value: '10,000+', label: 'Étudiants actifs' },
              { value: '500+', label: 'Problèmes résolus' },
              { value: '4.9/5', label: 'Note moyenne' },
              { value: '95%', label: 'Taux de satisfaction' },
            ].map((stat, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                className="text-center"
              >
                <div className="text-2xl md:text-3xl font-bold text-[var(--color-primary)]">
                  {stat.value}
                </div>
                <div className="text-sm text-[var(--color-text-secondary)]">{stat.label}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Quick Progress + Continue Learning */}
      <section className="max-w-7xl mx-auto px-4 py-12">
        <motion.div
          variants={container}
          initial="hidden"
          animate="show"
          className="grid md:grid-cols-3 gap-6 mb-12"
        >
          {/* Today's Progress */}
          <motion.div variants={item}>
            <Card className="h-full">
              <h3 className="text-lg font-semibold mb-4">Progression du jour</h3>
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span>Objectif quotidien</span>
                    <span className="font-medium">3/5 leçons</span>
                  </div>
                  <ProgressBar value={60} size="lg" />
                </div>
                <div className="flex items-center justify-between pt-4 border-t border-[var(--color-border)]">
                  <span className="text-sm text-[var(--color-text-secondary)]">Maîtrise globale</span>
                  <span className="text-lg font-bold text-[var(--color-accent)]">{Math.round(totalProgress)}%</span>
                </div>
              </div>
            </Card>
          </motion.div>

          {/* Continue Learning */}
          <motion.div variants={item} className="md:col-span-2">
            <Card className="h-full">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold">Continuer l&apos;apprentissage</h3>
                <Link href="/subjects" className="text-sm text-[var(--color-accent)] hover:underline">
                  Voir tout
                </Link>
              </div>
              <div className="flex items-center gap-4 p-4 rounded-xl bg-gradient-to-r from-purple-50 to-purple-100 dark:from-purple-900/20 dark:to-purple-800/20">
                <div className="w-12 h-12 rounded-xl bg-purple-500 flex items-center justify-center text-2xl">
                  📐
                </div>
                <div className="flex-1">
                  <h4 className="font-semibold">Les Suites Numériques</h4>
                  <p className="text-sm text-[var(--color-text-secondary)]">Mathématiques • Leçon 3/12</p>
                </div>
                <ProgressBar value={25} className="w-24" />
                <Button size="sm">Reprendre</Button>
              </div>
            </Card>
          </motion.div>
        </motion.div>

        {/* Subject Cards */}
        <div className="mb-12">
          <h2 className="text-2xl font-bold mb-6">Choisissez une matière</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {SUBJECTS.map((subject, i) => (
              <motion.div
                key={subject.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
              >
                <Link href={`/subjects/${subject.id}`}>
                  <SubjectCard
                    subject={subject}
                    progress={progress.subjectProgress[subject.id]?.masteryScore || 0}
                  />
                </Link>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Features */}
        <div>
          <h2 className="text-2xl font-bold mb-6">Pourquoi MorocBac?</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 + i * 0.1 }}
              >
                <Card hover className="h-full">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[var(--color-primary)] to-[var(--color-accent)] flex items-center justify-center mb-4">
                    <feature.icon className="w-6 h-6 text-white" />
                  </div>
                  <h3 className="font-semibold mb-2">{feature.title}</h3>
                  <p className="text-sm text-[var(--color-text-secondary)]">
                    {feature.description}
                  </p>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-gradient-to-r from-[var(--color-primary)] to-[var(--color-primary-light)] text-white py-16">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Prêt à exceller dans tes études?
          </h2>
          <p className="text-lg text-white/80 mb-8">
            Rejoins des milliers d&apos;étudiants qui préparent leur baccalauréat avec MorocBac.
          </p>
          <Link href="/subjects">
            <Button variant="accent" size="lg">
              Commencer gratuitement
              <ArrowRight className="ml-2 w-5 h-5" />
            </Button>
          </Link>
        </div>
      </section>
    </div>
  );
}
