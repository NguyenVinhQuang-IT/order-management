"use client";

import { type FormEvent, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronLeftIcon, EyeIcon, EyeOffIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";
import { ICE, MeshShader } from "@/components/login/mesh-shader";
import { SESSION_COOKIE, SESSION_MAX_AGE_SECONDS } from "@/lib/session-cookie";
import type { LoginFieldErrors, LoginRole } from "@/types/login-screen";

const EMPLOYEE_ID_PATTERN = /^\d{1,20}$/;

const ROLES: { id: LoginRole; label: string }[] = [
  { id: "employee", label: "Nhân viên" },
  { id: "manager", label: "Quản lý" },
];

function writeSessionCookie(token: string) {
  document.cookie = `${SESSION_COOKIE}=${encodeURIComponent(token)}; Path=/; Max-Age=${SESSION_MAX_AGE_SECONDS}; SameSite=Lax`;
}

export function LoginScreen() {
  return (
    <div className="dark relative min-h-svh bg-background text-foreground">
      <PageBackdrop />
      <div className="relative mx-auto flex min-h-svh max-w-360 items-stretch p-4 md:p-10 lg:p-16">
        <div className="relative grid w-full grid-cols-1 overflow-hidden rounded-3xl bg-card lg:grid-cols-[1fr_minmax(440px,560px)] ">
          <LeftPanel />
          <RightPanel />
        </div>
      </div>
    </div>
  );
}

function PageBackdrop() {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0"
      style={{
        background: [
          "radial-gradient(60% 50% at 10% 10%, color-mix(in srgb, var(--primary) 10%, transparent), transparent 65%)",
          "radial-gradient(50% 50% at 90% 100%, color-mix(in srgb, var(--foreground) 6%, transparent), transparent 65%)",
        ].join(", "),
      }}
    />
  );
}

function LeftPanel() {
  return (
    <div className="relative hidden overflow-hidden bg-[#0a0a0c] lg:block">
      <MeshShader palette={ICE} />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(120% 80% at 50% 50%, transparent 35%, rgba(0,0,0,0.55) 100%)",
        }}
      />

      <div className="relative flex h-full flex-col justify-between p-12">
        <div className="flex items-start justify-between"></div>

        <div className="max-w-md">
          <h2
            className="font-heading text-3xl font-semibold leading-tight md:text-4xl"
            style={{ textShadow: "0 1px 24px rgba(0,0,0,0.55)" }}
          >
            <span className="text-white">Quản lý đơn hàng.</span>
            <br />
          </h2>
          <p
            className="mt-5 max-w-sm text-sm leading-relaxed text-white/65"
            style={{ textShadow: "0 1px 16px rgba(0,0,0,0.55)" }}
          >
            Hệ thống quản lý công đoạn và quy trình
          </p>
        </div>
      </div>
    </div>
  );
}

function RightPanel() {
  return (
    <div className="relative flex min-h-[680px] flex-col overflow-y-auto bg-card text-foreground">
      <div className="mx-auto flex w-full max-w-md flex-1 flex-col px-6 py-10 lg:py-14">
        <Link
          href="/"
          className="mb-8 inline-flex w-fit items-center gap-1.5 font-mono text-[11px] text-muted-foreground uppercase tracking-[0.2em] lg:hidden"
        >
          <ChevronLeftIcon className="size-3.5" />
          Trang chủ
        </Link>
        <div className="flex items-center justify-center">
          <div>
            <Image
              src="/bsn.png"
              alt="BSN"
              width={200}
              height={40}
              className="w-35"
              priority
            />
          </div>
        </div>
        <div className="mt-12 flex flex-col gap-1.5">
          <h1 className="font-heading text-2xl font-semibold tracking-tight">
            Đăng nhập
          </h1>
          <p className="text-sm text-muted-foreground">
            Chọn vai trò rồi dùng mã nhân viên để tiếp tục.
          </p>
        </div>
        <SignInForm />
      </div>
    </div>
  );
}

function SignInForm() {
  const router = useRouter();
  const [role, setRole] = useState<LoginRole | "">("");
  const [employeeId, setEmployeeId] = useState("");
  const [password, setPassword] = useState("");
  const [reveal, setReveal] = useState(false);
  const [pending, setPending] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<LoginFieldErrors>({});

  function validate(): LoginFieldErrors {
    const next: LoginFieldErrors = {};
    if (!ROLES.some((item) => item.id === role)) {
      next.role = "Chọn vai trò.";
    }
    const trimmed = employeeId.trim();
    if (!trimmed) {
      next.employeeId = "Nhập mã nhân viên.";
    } else if (!EMPLOYEE_ID_PATTERN.test(trimmed)) {
      next.employeeId = "Mã nhân viên không hợp lệ.";
    }
    if (!password) {
      next.password = "Nhập mật khẩu.";
    }
    return next;
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const next = validate();
    setFieldErrors(next);
    if (Object.keys(next).length > 0 || !role) return;

    setPending(true);
    try {
      const response = await fetch("/api/login", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ id: Number(employeeId), password, role }),
      });
      const body = (await response.json()) as { status?: string; message?: string; token?: string };
      if (body.status !== "success" || !body.token) {
        setFieldErrors({ form: body.message || "Có lỗi xảy ra" });
        return;
      }
      writeSessionCookie(body.token);
      router.push(role === "manager" ? "/employee" : "/");
      router.refresh();
    } catch {
      setFieldErrors({ form: "Có lỗi xảy ra" });
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="mt-8 flex flex-col gap-4" noValidate>
      <Field data-invalid={Boolean(fieldErrors.role) || undefined}>
        <FieldLabel>Vai trò</FieldLabel>
        <div
          className="grid grid-cols-2 gap-2.5"
          role="radiogroup"
          aria-label="Vai trò"
          aria-invalid={Boolean(fieldErrors.role)}
        >
          {ROLES.map((item) => {
            const selected = role === item.id;
            return (
              <Button
                key={item.id}
                type="button"
                variant={selected ? "default" : "outline"}
                size="lg"
                className="w-full"
                role="radio"
                aria-checked={selected}
                onClick={() => {
                  setRole(item.id);
                  if (fieldErrors.role) {
                    setFieldErrors((current) => ({
                      ...current,
                      role: undefined,
                    }));
                  }
                }}
              >
                {item.label}
              </Button>
            );
          })}
        </div>
        {fieldErrors.role ? <FieldError>{fieldErrors.role}</FieldError> : null}
      </Field>

      <Field data-invalid={Boolean(fieldErrors.employeeId) || undefined}>
        <FieldLabel htmlFor="login-employee-id">
          Mã nhân viên
          <span className="text-muted-foreground">*</span>
        </FieldLabel>
        <Input
          id="login-employee-id"
          className="h-12 rounded-full px-4 text-base md:text-base"
          type="text"
          name="employeeId"
          autoComplete="username"
          inputMode="numeric"
          pattern="[0-9]*"
          spellCheck={false}
          placeholder="Nhập mã nhân viên"
          value={employeeId}
          aria-invalid={Boolean(fieldErrors.employeeId)}
          onChange={(event) => {
            setEmployeeId(event.target.value.replace(/\D/g, ""));
            if (fieldErrors.employeeId) {
              setFieldErrors((current) => ({
                ...current,
                employeeId: undefined,
              }));
            }
          }}
        />
        {fieldErrors.employeeId ? (
          <FieldError>{fieldErrors.employeeId}</FieldError>
        ) : null}
      </Field>

      <Field data-invalid={Boolean(fieldErrors.password) || undefined}>
        <FieldLabel htmlFor="login-password">
          Mật khẩu
          <span className="text-muted-foreground">*</span>
        </FieldLabel>
        <InputGroup className="h-12 rounded-full">
          <InputGroupInput
            id="login-password"
            className="h-12 px-4 text-base md:text-base"
            type={reveal ? "text" : "password"}
            name="password"
            autoComplete="current-password"
            placeholder="••••••••"
            value={password}
            aria-invalid={Boolean(fieldErrors.password)}
            onChange={(event) => {
              setPassword(event.target.value);
              if (fieldErrors.password) {
                setFieldErrors((current) => ({
                  ...current,
                  password: undefined,
                }));
              }
            }}
          />
          <InputGroupAddon align="inline-end">
            <button
              type="button"
              onClick={() => setReveal((value) => !value)}
              aria-label={reveal ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
              className="cursor-pointer rounded p-1 text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
            >
              {reveal ? (
                <EyeOffIcon className="size-4" />
              ) : (
                <EyeIcon className="size-4" />
              )}
            </button>
          </InputGroupAddon>
        </InputGroup>
        {fieldErrors.password ? (
          <FieldError>{fieldErrors.password}</FieldError>
        ) : null}
      </Field>

      {fieldErrors.form ? <FieldError>{fieldErrors.form}</FieldError> : null}

      <Button type="submit" size="lg" className="mt-2 h-12 w-full rounded-full" disabled={pending}>
        {pending ? "Đang đăng nhập" : "Đăng nhập"}
      </Button>
    </form>
  );
}
