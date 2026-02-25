'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Image from 'next/image';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  User,
  LogOut,
  Briefcase,
  Building2,
  Users,
  CalendarDays,
  Palmtree,
  Clock,
  IdCardLanyard,
  XCircle, // Добавили иконку для ошибки
} from 'lucide-react';

// Описываем структуру данных, которую ждем от FastAPI
interface EmployeeData {
  name: string;
  position: string;
  department: string;
  manager: string;
  vacationDays: number;
  nextVacation: string;
  timeOff: number;
}

export default function EmployeeDashboardPage() {
  const router = useRouter();
  const params = useParams();
  const rfid = params.id as string;

  // Состояния для работы с API
  const [employee, setEmployee] = useState<EmployeeData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [timeLeft, setTimeLeft] = useState(30);

  // Запрос к FastAPI серверу
  useEffect(() => {
    const fetchEmployee = async () => {
      setIsLoading(true);
      try {
        const response = await fetch(`http://localhost:8000/employee/${rfid}`, {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
          },
          // Отключаем кэш, чтобы всегда получать свежие данные от бэкенда
          cache: 'no-store',
        });

        if (!response.ok) {
          if (response.status === 404)
            throw new Error('Сотрудник не найден в базе данных');
          throw new Error('Ошибка связи с сервером');
        }

        const data = await response.json();
        setEmployee(data);
      } catch (err: any) {
        console.error('Fetch error:', err);
        setError(err.message);
      } finally {
        setIsLoading(false);
      }
    };

    fetchEmployee();
  }, [rfid]);

  // Таймер автовыхода
  useEffect(() => {
    if (isLoading) return;
    if (timeLeft <= 0) {
      router.push('/');
      return;
    }
    const interval = setInterval(() => {
      setTimeLeft((prev) => prev - 1);
    }, 1000);

    const resetTimer = () => setTimeLeft(30);
    window.addEventListener('click', resetTimer);
    window.addEventListener('touchstart', resetTimer);

    return () => {
      clearInterval(interval);
      window.removeEventListener('click', resetTimer);
      window.removeEventListener('touchstart', resetTimer);
    };
  }, [isLoading, timeLeft, router]);

  const handleLogout = () => router.push('/');

  // 1. ЭКРАН ЗАГРУЗКИ (Пока ждем ответ от FastAPI)
  if (isLoading) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50">
        <div className="h-12 w-12 animate-spin rounded-full border-4 border-brand border-t-transparent"></div>
        <p className="mt-4 text-lg font-medium text-slate-600">
          Связь с базой данных...
        </p>
      </div>
    );
  }

  // 2. ЭКРАН ОШИБКИ (Если карты нет в базе Python)
  if (error || !employee) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 p-6 text-center">
        <XCircle className="mb-6 h-24 w-24 text-red-500" />
        <h1 className="mb-2 text-3xl font-bold text-slate-900">
          Доступ запрещен
        </h1>
        <p className="mb-8 text-lg text-slate-500">
          {error || 'Неизвестная ошибка'}
        </p>
        <p className="mb-8 text-sm text-slate-400">Считан код: {rfid}</p>
        <Button
          size="lg"
          onClick={handleLogout}
          className="bg-brand px-8 text-lg"
        >
          На главную
        </Button>
      </div>
    );
  }

  // 3. ЭКРАН УСПЕХА (Отрисовка реальных данных)
  return (
    <div className="min-h-screen bg-slate-100 p-4 md:p-8">
      <div className="mx-auto max-w-6xl space-y-6">
        {/* HEADER */}
        <header className="flex w-full flex-row items-center justify-between rounded-2xl bg-white p-6 shadow-sm">
          <div className="flex h-16 w-40 items-center justify-start">
            <Image
              src="/logoNav.png"
              alt="СТАРТ"
              width={160}
              height={64}
              className="h-full w-auto object-contain"
            />
          </div>

          <div className="flex flex-row items-center gap-6">
            <div className="flex flex-col text-right">
              <span className="text-sm font-medium text-slate-500">
                Автоматический выход
              </span>
              <span
                className={`text-2xl font-bold ${timeLeft <= 10 ? 'text-red-500' : 'text-brand'}`}
              >
                00:{timeLeft.toString().padStart(2, '0')}
              </span>
            </div>
            <Button
              size="lg"
              variant="destructive"
              className="flex items-center gap-2 px-6 py-6 text-lg"
              onClick={handleLogout}
            >
              <LogOut className="h-6 w-6" />
              Завершить сеанс
            </Button>
          </div>
        </header>

        {/* ОСНОВНОЙ КОНТЕНТ */}
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
          {/* ЛЕВАЯ КАРТОЧКА: ЛИЧНАЯ ИНФОРМАЦИЯ */}
          <Card className="flex flex-col overflow-hidden border-none shadow-md">
            <CardHeader className="border-b border-slate-100 bg-slate-50/80 px-6 py-5">
              <CardTitle className="flex items-center gap-3 text-xl text-slate-800">
                <User className="h-6 w-6 text-brand" />
                Личная информация
              </CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-6 p-6 sm:flex-row sm:items-start">
              <div className="flex h-40 w-40 shrink-0 items-center justify-center rounded-2xl bg-brand/10 text-brand shadow-inner">
                <User className="h-20 w-20" />
              </div>

              <div className="flex w-full flex-col space-y-5">
                <div className="flex flex-col space-y-1">
                  <h1 className="text-3xl leading-tight font-bold text-slate-900">
                    {employee.name}
                  </h1>
                  <div className="flex items-center gap-2 text-lg font-medium text-slate-500">
                    <IdCardLanyard className="h-5 w-5" />
                    <span>Табельный ID: {rfid}</span>
                  </div>
                </div>

                <div className="flex flex-col gap-3">
                  <div className="flex w-full items-center gap-4 rounded-xl bg-slate-50 p-4">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white shadow-sm">
                      <Briefcase className="h-5 w-5 text-slate-400" />
                    </div>
                    <div className="flex flex-col">
                      <span className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
                        Должность
                      </span>
                      <span className="text-base font-semibold text-slate-900">
                        {employee.position}
                      </span>
                    </div>
                  </div>

                  <div className="flex w-full items-center gap-4 rounded-xl bg-slate-50 p-4">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white shadow-sm">
                      <Building2 className="h-5 w-5 text-slate-400" />
                    </div>
                    <div className="flex flex-col">
                      <span className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
                        Отдел
                      </span>
                      <span className="text-base font-semibold text-slate-900">
                        {employee.department}
                      </span>
                    </div>
                  </div>

                  <div className="flex w-full items-center gap-4 rounded-xl bg-slate-50 p-4">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white shadow-sm">
                      <Users className="h-5 w-5 text-slate-400" />
                    </div>
                    <div className="flex flex-col">
                      <span className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
                        Руководитель
                      </span>
                      <span className="text-base font-semibold text-slate-900">
                        {employee.manager}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* ПРАВАЯ КАРТОЧКА: ОТПУСКА */}
          <Card className="flex flex-col overflow-hidden border-none shadow-md">
            <CardHeader className="border-b border-slate-100 bg-slate-50/80 px-6 py-5">
              <CardTitle className="flex items-center gap-3 text-xl text-slate-800">
                <CalendarDays className="h-6 w-6 text-emerald-500" />
                Отпуска и отгулы
              </CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-4 p-6">
              <div className="flex w-full items-center justify-between rounded-xl border border-slate-100 bg-white p-5 shadow-sm">
                <div className="flex items-center gap-5">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-blue-50 text-blue-600">
                    <Palmtree className="h-7 w-7" />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-lg font-bold text-slate-900">
                      Остаток дней отпуска
                    </span>
                    <span className="text-sm font-medium text-slate-500">
                      Доступно для оформления
                    </span>
                  </div>
                </div>
                <div className="flex items-baseline gap-1">
                  <span className="text-4xl font-black text-brand">
                    {employee.vacationDays}
                  </span>
                  <span className="text-base font-semibold text-slate-500">
                    дней
                  </span>
                </div>
              </div>

              <div className="flex w-full items-center justify-between rounded-xl border border-slate-100 bg-white p-5 shadow-sm">
                <div className="flex items-center gap-5">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                    <CalendarDays className="h-7 w-7" />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-lg font-bold text-slate-900">
                      Ближайший отпуск
                    </span>
                    <span className="text-sm font-medium text-slate-500">
                      По графику на год
                    </span>
                  </div>
                </div>
                <div className="flex items-center">
                  <span className="rounded-lg bg-emerald-100 px-4 py-2 text-xl font-bold text-emerald-700">
                    {employee.nextVacation}
                  </span>
                </div>
              </div>

              <div className="flex w-full items-center justify-between rounded-xl border border-slate-100 bg-white p-5 shadow-sm">
                <div className="flex items-center gap-5">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-amber-50 text-amber-600">
                    <Clock className="h-7 w-7" />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-lg font-bold text-slate-900">
                      Баланс отгулов
                    </span>
                    <span className="text-sm font-medium text-slate-500">
                      За переработки
                    </span>
                  </div>
                </div>
                <div className="flex items-baseline gap-1">
                  <span className="text-4xl font-black text-amber-500">
                    {employee.timeOff}
                  </span>
                  <span className="text-base font-semibold text-slate-500">
                    дня
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
