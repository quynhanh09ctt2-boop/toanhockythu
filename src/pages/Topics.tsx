import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { CURRICULUM } from '@/src/data/curriculum';
import { motion } from 'motion/react';
import { ArrowLeft, Star, Zap, Brain, Lock } from 'lucide-react';
import { Button } from '@/src/components/ui/button';
import { useLanguage } from '@/src/contexts/LanguageContext';

const Topics = () => {
  const { gradeId } = useParams();
  const navigate = useNavigate();
  const grade = CURRICULUM.find(g => g.id === Number(gradeId));
  const { t, language } = useLanguage();
  const studentGrade = localStorage.getItem('studentGrade');

  if (!grade) {
    return <div className="text-center text-2xl text-red-500">Không tìm thấy lớp học!</div>;
  }

  const isAllowed = studentGrade === String(grade.id);

  if (!isAllowed) {
    return (
      <div className="max-w-2xl mx-auto text-center py-20">
        <div className="w-24 h-24 bg-red-100 text-red-500 rounded-full flex items-center justify-center mx-auto mb-6">
          <Lock className="w-12 h-12" />
        </div>
        <h2 className="text-3xl font-bold text-slate-800 mb-4">
          {language === 'en' ? 'Access Denied' : 'Không có quyền truy cập'}
        </h2>
        <p className="text-xl text-slate-600 mb-8">
          {!studentGrade 
            ? (language === 'en' ? 'Please login and select your grade first.' : 'Vui lòng đăng nhập và chọn khối lớp trước.')
            : (language === 'en' 
                ? `You can only access topics for Grade ${studentGrade}.` 
                : `Em chỉ được phép làm bài tập của Khối ${studentGrade}.`)}
        </p>
        <Link to="/">
          <Button className="bg-indigo-600 hover:bg-indigo-700 text-white px-8 py-3 rounded-xl text-lg">
            {language === 'en' ? 'Back to Home' : 'Quay lại Trang chủ'}
          </Button>
        </Link>
      </div>
    );
  }

  const icons = [Zap, Brain, Star];

  return (
    <div className="max-w-4xl mx-auto">
      <Link to="/" className="inline-flex items-center text-indigo-600 font-medium mb-8 hover:underline">
        <ArrowLeft className="w-4 h-4 mr-2" /> {t('topics.back')}
      </Link>

      <motion.div 
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        className="mb-10"
      >
        <h1 className="text-3xl md:text-4xl font-bold text-indigo-900 mb-2">
          {language === 'vi-en' ? `Chương trình ${grade.name} / ${grade.nameEn} Program` : language === 'en' ? `${grade.nameEn} Program` : `Chương trình ${grade.name}`}
        </h1>
        <p className="text-slate-600 text-lg">
          {t('topics.subtitle')}
        </p>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {grade.topics.map((topic, index) => {
          const Icon = icons[index % icons.length];
          return (
            <Link key={topic.id} to={`/grade/${gradeId}/topic/${topic.id}`}>
              <motion.div
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="bg-white rounded-2xl p-6 shadow-lg border border-indigo-50 hover:border-indigo-200 hover:shadow-xl transition-all flex items-start gap-4 h-full"
              >
                <div className={`p-3 rounded-xl shrink-0 ${
                  index === 0 ? 'bg-purple-100 text-purple-600' :
                  index === 1 ? 'bg-pink-100 text-pink-600' :
                  'bg-cyan-100 text-cyan-600'
                }`}>
                  <Icon className="w-8 h-8" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-slate-800 mb-2">
                    {language === 'vi-en' ? `${topic.name} / ${topic.nameEn}` : language === 'en' ? topic.nameEn : topic.name}
                  </h3>
                  <p className="text-slate-500 leading-relaxed">
                    {language === 'vi-en' ? `${topic.description} / ${topic.descriptionEn}` : language === 'en' ? topic.descriptionEn : topic.description}
                  </p>
                </div>
              </motion.div>
            </Link>
          );
        })}
      </div>
    </div>
  );
};

export default Topics;
