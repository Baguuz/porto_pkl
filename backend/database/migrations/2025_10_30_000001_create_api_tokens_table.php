<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
	public function up(): void
	{
		Schema::create('api_tokens', function (Blueprint $table) {
			$table->id();
			$table->unsignedBigInteger('user_id');
			$table->string('token_hash');
			$table->string('abilities')->nullable();
			$table->timestamp('expires_at')->nullable();
			$table->timestamps();
			$table->index('user_id');
		});
	}

	public function down(): void
	{
		Schema::dropIfExists('api_tokens');
	}
};






