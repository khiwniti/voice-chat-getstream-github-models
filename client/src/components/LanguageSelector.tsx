import { useState } from "react";
import { Check, Globe } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useTranslation } from "@/hooks/useTranslation";
import { SUPPORTED_LANGUAGES, type Language } from "@/i18n";

export function LanguageSelector() {
  const { language, setLanguage, t } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);

  const handleLanguageChange = (newLanguage: Language) => {
    setLanguage(newLanguage);
    setIsOpen(false);
  };

  const currentLanguageInfo = SUPPORTED_LANGUAGES[language];

  return (
    <DropdownMenu open={isOpen} onOpenChange={setIsOpen}>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          className="gap-2"
          data-testid="language-selector"
          aria-label={t("a11y.languageSelector")}
        >
          <Globe className="h-4 w-4" />
          <span className="hidden sm:inline">
            {currentLanguageInfo.flag} {currentLanguageInfo.nativeName}
          </span>
          <span className="sm:hidden">{currentLanguageInfo.flag}</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuLabel>{t("settings.language")}</DropdownMenuLabel>
        <DropdownMenuSeparator />
        <div className="max-h-[300px] overflow-y-auto">
          {Object.entries(SUPPORTED_LANGUAGES).map(([code, info]) => {
            const isSelected = language === code;
            return (
              <DropdownMenuItem
                key={code}
                onClick={() => handleLanguageChange(code as Language)}
                className="cursor-pointer flex items-center justify-between"
              >
                <span className="flex items-center gap-2">
                  <span className="text-lg">{info.flag}</span>
                  <span className="flex flex-col">
                    <span className="font-medium">{info.nativeName}</span>
                    <span className="text-xs text-muted-foreground">
                      {info.name}
                    </span>
                  </span>
                </span>
                {isSelected && (
                  <Check className="h-4 w-4 text-primary" aria-label="Selected" />
                )}
              </DropdownMenuItem>
            );
          })}
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
