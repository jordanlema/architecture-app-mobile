<?php

namespace App\Services;

final class TotpService
{
    private const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';

    public function generateSecret(): string
    {
        return $this->encodeBase32(random_bytes(20));
    }

    public function verify(string $secret, string $code): bool
    {
        if (! preg_match('/^\d{6}$/', $code)) {
            return false;
        }

        $counter = (int) floor(time() / 30);
        for ($offset = -1; $offset <= 1; $offset++) {
            if (hash_equals($this->code($secret, $counter + $offset), $code)) {
                return true;
            }
        }

        return false;
    }

    public function encryptSecret(string $secret, string $key): string
    {
        $iv = random_bytes(12);
        $tag = '';
        $cipherText = openssl_encrypt($secret, 'aes-256-gcm', $key, OPENSSL_RAW_DATA, $iv, $tag);
        if ($cipherText === false) {
            throw new \RuntimeException('Unable to encrypt the MFA secret.');
        }

        return implode('.', array_map($this->encodeBase64Url(...), [$iv, $tag, $cipherText]));
    }

    public function decryptSecret(string $value, string $key): string
    {
        $parts = explode('.', $value);
        if (count($parts) !== 3) {
            throw new \RuntimeException('Invalid encrypted MFA secret.');
        }

        [$iv, $tag, $cipherText] = array_map($this->decodeBase64Url(...), $parts);
        $secret = openssl_decrypt($cipherText, 'aes-256-gcm', $key, OPENSSL_RAW_DATA, $iv, $tag);
        if ($secret === false) {
            throw new \RuntimeException('Invalid encrypted MFA secret.');
        }

        return $secret;
    }

    public function otpAuthUri(string $secret, string $email): string
    {
        $label = rawurlencode('Obra Control:'.$email);

        return 'otpauth://totp/'.$label.'?secret='.$secret.'&issuer=Obra%20Control&algorithm=SHA1&digits=6&period=30';
    }

    private function code(string $secret, int $counter): string
    {
        $key = $this->decodeBase32($secret);
        $message = pack('N2', ($counter >> 32) & 0xffffffff, $counter & 0xffffffff);
        $digest = hash_hmac('sha1', $message, $key, true);
        $offset = ord($digest[19]) & 0x0f;
        $number = unpack('N', substr($digest, $offset, 4))[1] & 0x7fffffff;

        return str_pad((string) ($number % 1_000_000), 6, '0', STR_PAD_LEFT);
    }

    private function encodeBase32(string $bytes): string
    {
        $bits = 0;
        $value = 0;
        $output = '';
        foreach (unpack('C*', $bytes) as $byte) {
            $value = ($value << 8) | $byte;
            $bits += 8;
            while ($bits >= 5) {
                $output .= self::ALPHABET[($value >> ($bits - 5)) & 31];
                $bits -= 5;
            }
        }
        if ($bits > 0) {
            $output .= self::ALPHABET[($value << (5 - $bits)) & 31];
        }

        return $output;
    }

    private function decodeBase32(string $value): string
    {
        $bits = 0;
        $buffer = 0;
        $bytes = '';
        foreach (str_split(strtoupper($value)) as $character) {
            $index = strpos(self::ALPHABET, $character);
            if ($index === false) {
                throw new \RuntimeException('Invalid Base32 MFA secret.');
            }
            $buffer = ($buffer << 5) | $index;
            $bits += 5;
            if ($bits >= 8) {
                $bytes .= chr(($buffer >> ($bits - 8)) & 255);
                $bits -= 8;
            }
        }

        return $bytes;
    }

    private function encodeBase64Url(string $value): string
    {
        return rtrim(strtr(base64_encode($value), '+/', '-_'), '=');
    }

    private function decodeBase64Url(string $value): string
    {
        $decoded = base64_decode(strtr($value, '-_', '+/'), true);
        if ($decoded === false) {
            throw new \RuntimeException('Invalid encrypted MFA secret.');
        }

        return $decoded;
    }
}
