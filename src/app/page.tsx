'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { KeyRound, Loader2, IdCardLanyard } from 'lucide-react';

export default function AccessControlPage() {
  const router = useRouter();
  const [isProcessing, setIsProcessing] = useState(false);
  const [manualInput, setManualInput] = useState('');

  const bufferRef = useRef('');
  const lastKeyTimeRef = useRef(Date.now());

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (isProcessing) return;
      if (document.activeElement?.tagName === 'INPUT') return;

      const currentTime = Date.now();
      if (currentTime - lastKeyTimeRef.current > 50) {
        bufferRef.current = '';
      }
      lastKeyTimeRef.current = currentTime;

      if (e.key === 'Enter') {
        if (bufferRef.current.length > 5) {
          handleScan(bufferRef.current);
        }
        bufferRef.current = '';
        return;
      }

      if (e.key.length === 1) {
        bufferRef.current += e.key;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isProcessing]);

  const handleScan = (rfidData: string) => {
    if (!rfidData.trim()) return;
    setIsProcessing(true); // Включаем спиннер загрузки

    // Перенаправляем на страницу профиля, передавая ID пропуска в URL
    router.push(`/profile/${rfidData}`);
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleScan(manualInput);
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 p-4">
      <div className="mb-8">
        <Image
          src="/logoStart.png"
          alt="Логотип СТАРТ"
          width={100}
          height={60}
          className="object-contain"
        />
      </div>

      <Card className="w-full max-w-md border-slate-100 shadow-lg">
        <CardContent className="pt-6">
          <div className="flex flex-col items-center space-y-6 py-4 text-center">
            {/* Анимация (Пульс или Загрузка) */}
            <div className="relative pt-4">
              {isProcessing ? (
                <div className="flex h-24 w-24 items-center justify-center rounded-full bg-slate-100">
                  <Loader2 className="h-10 w-10 animate-spin text-brand" />
                </div>
              ) : (
                <div className="flex h-24 w-24 animate-ringPulse items-center justify-center rounded-full bg-brand-light">
                  <IdCardLanyard className="h-10 w-10 text-brand" />
                </div>
              )}
            </div>

            <div className="space-y-2">
              <h2 className="text-2xl font-semibold tracking-tight text-slate-900">
                {isProcessing ? 'Обработка данных...' : 'Ожидание пропуска'}
              </h2>
              <p className="text-sm text-slate-500">
                {isProcessing
                  ? 'Проверка базы данных'
                  : 'Приложите вашу карту к считывателю'}
              </p>
            </div>

            {/* БЛОК РУЧНОГО ВВОДА */}
            <div className="w-full border-t border-slate-100 pt-6">
              <form onSubmit={handleManualSubmit} className="flex gap-2">
                <Input
                  type="text"
                  placeholder="Или введите ID вручную..."
                  value={manualInput}
                  onChange={(e) => setManualInput(e.target.value)}
                  disabled={isProcessing}
                  className="bg-slate-50 focus-visible:ring-brand"
                />
                <Button
                  type="submit"
                  disabled={isProcessing}
                  className="bg-brand hover:bg-brand/90"
                >
                  <KeyRound className="mr-2 h-4 w-4" />
                  Ввод
                </Button>
              </form>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
