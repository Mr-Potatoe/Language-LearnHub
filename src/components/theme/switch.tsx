"use client";

import * as React from "react";
import IconButton from "@mui/material/IconButton";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import ListItemIcon from "@mui/material/ListItemIcon";
import ListItemText from "@mui/material/ListItemText";
import Typography from "@mui/material/Typography";
import Tooltip from "@mui/material/Tooltip";
import Box from "@mui/material/Box";
import { useTheme } from "next-themes";
import { Sun, Moon, Laptop, Check } from "lucide-react";

export function ThemeSwitch() {
  const [mounted, setMounted] = React.useState(false);
  const { theme, setTheme } = useTheme();
  const [anchorEl, setAnchorEl] = React.useState<null | HTMLElement>(null);
  const open = Boolean(anchorEl);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return <Box sx={{ width: 36, height: 36 }} />;
  }

  const handleClick = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleSelectTheme = (newTheme: string) => {
    setTheme(newTheme);
    handleClose();
  };

  return (
    <>
      <Tooltip title="Switch theme">
        <IconButton
          id="theme-switch-btn"
          onClick={handleClick}
          size="small"
          aria-controls={open ? "theme-menu" : undefined}
          aria-haspopup="true"
          aria-expanded={open ? "true" : undefined}
          sx={{
            width: 36,
            height: 36,
            borderRadius: 2,
            border: "1px solid",
            borderColor: "divider",
            bgcolor: "background.paper",
            backdropFilter: "blur(8px)",
            transition: "all 0.2s ease",
            "&:hover": {
              borderColor: "primary.main",
              bgcolor: "action.hover",
              transform: "scale(1.05)",
            },
          }}
        >
          {theme === "light" ? (
            <Sun size={18} className="text-amber-500" />
          ) : theme === "dark" ? (
            <Moon size={18} className="text-sky-400" />
          ) : (
            <Laptop size={18} className="text-slate-400" />
          )}
        </IconButton>
      </Tooltip>

      <Menu
        id="theme-menu"
        anchorEl={anchorEl}
        open={open}
        onClose={handleClose}
        transformOrigin={{ horizontal: "right", vertical: "top" }}
        anchorOrigin={{ horizontal: "right", vertical: "bottom" }}
        slotProps={{
          paper: {
            sx: {
              mt: 1,
              minWidth: 150,
              boxShadow: "0 10px 25px -5px rgba(0,0,0,0.15)",
              border: "1px solid",
              borderColor: "divider",
            },
          },
        }}
      >
        <MenuItem
          onClick={() => handleSelectTheme("light")}
          selected={theme === "light"}
          sx={{ py: 1, px: 1.5, gap: 1 }}
        >
          <ListItemIcon sx={{ minWidth: 28, color: "warning.main" }}>
            <Sun size={16} />
          </ListItemIcon>
          <ListItemText
            primary={
              <Typography sx={{ fontSize: "0.85rem", fontWeight: 500 }}>
                Light
              </Typography>
            }
          />
          {theme === "light" && <Check size={14} className="text-primary" />}
        </MenuItem>

        <MenuItem
          onClick={() => handleSelectTheme("dark")}
          selected={theme === "dark"}
          sx={{ py: 1, px: 1.5, gap: 1 }}
        >
          <ListItemIcon sx={{ minWidth: 28, color: "primary.main" }}>
            <Moon size={16} />
          </ListItemIcon>
          <ListItemText
            primary={
              <Typography sx={{ fontSize: "0.85rem", fontWeight: 500 }}>
                Dark
              </Typography>
            }
          />
          {theme === "dark" && <Check size={14} className="text-primary" />}
        </MenuItem>

        <MenuItem
          onClick={() => handleSelectTheme("system")}
          selected={theme === "system"}
          sx={{ py: 1, px: 1.5, gap: 1 }}
        >
          <ListItemIcon sx={{ minWidth: 28, color: "text.secondary" }}>
            <Laptop size={16} />
          </ListItemIcon>
          <ListItemText
            primary={
              <Typography sx={{ fontSize: "0.85rem", fontWeight: 500 }}>
                System
              </Typography>
            }
          />
          {theme === "system" && <Check size={14} className="text-primary" />}
        </MenuItem>
      </Menu>
    </>
  );
}